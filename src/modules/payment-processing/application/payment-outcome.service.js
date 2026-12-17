import { Dependencies, Logger } from '@nestjs/common';
import { OUTCOME_TYPE, PAYMENT_STATUS } from '../../../shared/contracts/data-shapes.js';
import { createEvent, EVENT_TYPE } from '../../../shared/contracts/events.js';
import { ACCOUNTS_PORT, CATALOG_PORT, EVENT_PUBLISHER, FEES_PORT, WALLET_PORT } from '../../../shared/contracts/ports.js';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { Money } from '../../../shared/money/money.js';
import { NotificationService } from '../../notifications/application/notification.service.js';
import { PaymentRepository } from '../adapters/payment.repository.js';
import { changePaymentStatus } from './change-payment-status.js';
import { PAYMENT_SETTINGS } from './payment-settings.js';

const NO_MONEY = new Money('0');

function whyIgnored(status, outcomeType) {
  if ([PAYMENT_STATUS.INITIATED, PAYMENT_STATUS.FUNDS_HELD].includes(status)) return 'PAYMENT_NOT_SENT';
  if (![PAYMENT_STATUS.SENT_TO_BILLER, PAYMENT_STATUS.UNKNOWN].includes(status)) return 'PAYMENT_ALREADY_FINAL';
  const stillUnknown = outcomeType === OUTCOME_TYPE.INDETERMINATE && status === PAYMENT_STATUS.UNKNOWN;
  return outcomeType === OUTCOME_TYPE.ACCEPTED || stillUnknown ? 'OUTCOME_NOT_FINAL' : null;
}

/**
 * PaymentOutcomePort: the single way to finish a payment. Live answers, callbacks, re-queries
 * and reconciliation all come here. The first final result wins, and later ones are ignored.
 */
@Dependencies(ACCOUNTS_PORT, CATALOG_PORT, FEES_PORT, WALLET_PORT, EVENT_PUBLISHER, PaymentRepository, TransactionRunner, NotificationService)
export class PaymentOutcomeService {
  logger = new Logger('PaymentOutcomeService');

  constructor(accounts, catalog, fees, wallet, events, payments, transactions, notifications) {
    this.accounts = accounts;
    this.catalog = catalog;
    this.fees = fees;
    this.wallet = wallet;
    this.events = events;
    this.payments = payments;
    this.transactions = transactions;
    this.notifications = notifications;
  }

  async applyOutcome({ paymentReference, outcome, source, evidenceId }) {
    const found = await this.transactions.run((tx) => this.payments.findByReference(tx, paymentReference));
    if (!found) {
      throw new DomainError(ERROR_KINDS.NOT_FOUND, 'PAYMENT_NOT_FOUND', 'This payment does not exist.');
    }
    const biller = await this.catalog.getBiller(found.billerId);

    // One transaction: the status, the money and the event are saved together, or not at all.
    let finalEvent = null;
    const result = await this.transactions.run(async (tx) => {
      const payment = await this.payments.lock(tx, paymentReference);
      const ignoredReason = whyIgnored(payment.status, outcome.type);
      if (ignoredReason) {
        if (outcome.type === OUTCOME_TYPE.ACCEPTED) await this.payments.saveBillerReference(tx, payment, outcome.billerReference);
        return { applied: false, status: payment.status, ignoredReason };
      }
      const reason = [outcome.type, 'from', source, evidenceId].filter(Boolean).join(' ');
      const applied = await this.#apply(tx, payment, biller, outcome, reason);
      finalEvent = applied.event ?? null;
      return { applied: true, status: applied.status, ignoredReason: null };
    });

    if (result.ignoredReason === 'PAYMENT_ALREADY_FINAL') {
      this.logger.warn(`Ignored ${outcome.type} from ${source} for ${paymentReference}, which is already ${result.status}`);
    }
    if (result.applied && finalEvent) {
      try {
        await this.notifications.handlePaymentEvent(finalEvent);
      } catch (error) {
        this.logger.error('Could not notify the customer about the payment outcome', error.stack);
      }
    }
    return result;
  }

  #apply(tx, payment, biller, outcome, reason) {
    if (outcome.type === OUTCOME_TYPE.CONFIRMED) return this.#complete(tx, payment, biller, outcome, reason);
    if (outcome.type === OUTCOME_TYPE.REFUSED) return this.#failAndRefund(tx, payment, biller, outcome, reason);
    return this.#markUnknown(tx, payment, reason);
  }

  /** No clear answer: the money stays held, and PaymentJobs asks the biller again later. */
  async #markUnknown(tx, payment, reason) {
    const status = await changePaymentStatus(this.payments, tx, payment.reference, 'markUnknown', { reason });
    await this.payments.saveRetries(tx, payment.id, PAYMENT_SETTINGS.requeryDelaysInMinutes);
    return { status };
  }

  async #complete(tx, payment, biller, { billerReference }, reason) {
    const status = await changePaymentStatus(this.payments, tx, payment.reference, 'complete', { reason, billerReference });
    await this.wallet.capture(tx, this.#movement(payment, 'Payment completed'));

    const commission = payment.agentId && payment.commissionAmount.compare(NO_MONEY) > 0
      ? await this.#payAgent(tx, payment) : null;
    await this.fees.recordFinancials(tx, {
      paymentId: payment.id,
      grossFeeIncome: payment.serviceFee,
      commissionExpense: payment.commissionAmount,
      commissionLedgerEntryId: commission?.ledgerEntryId ?? null,
    });
    const event = createEvent(EVENT_TYPE.PAYMENT_COMPLETED, this.#payload(payment, biller));
    await this.events.publish(tx, event);
    return { status, event };
  }

  async #failAndRefund(tx, payment, biller, outcome, reason) {
    const {
      providerErrorCode, reasonCode = 'BILLER_REFUSED', customerMessage = 'The biller refused this payment.',
    } = outcome;
    await changePaymentStatus(this.payments, tx, payment.reference, 'fail', { reason, reasonCode, customerMessage, providerErrorCode });
    const event = createEvent(EVENT_TYPE.PAYMENT_FAILED, {
      ...this.#payload(payment, biller), reasonCode, customerMessage,
    });
    await this.events.publish(tx, event);
    await this.wallet.release(tx, this.#movement(payment, 'Refund of a failed payment'));
    const status = await changePaymentStatus(this.payments, tx, payment.reference, 'refund', { reason: 'Bill and fee returned to the wallet' });
    return { status, event };
  }

  async #payAgent(tx, payment) {
    const agent = await this.accounts.getAccount(tx, payment.agentId);
    return this.wallet.creditCommission(tx, {
      paymentId: payment.id, walletId: agent.walletId, amount: payment.commissionAmount, reason: `Commission for ${payment.reference}`,
    });
  }

  /** Always the full amount: the bill plus the fee. */
  #movement(payment, reason) {
    return { paymentId: payment.id, walletId: payment.payerWalletId, amount: payment.totalAmount, reason };
  }

  #payload(payment, biller) {
    return {
      paymentId: payment.id,
      reference: payment.reference,
      customerId: payment.customerId,
      billerName: biller.name,
      billAmount: payment.billAmount.toString(),
      serviceFee: payment.serviceFee.toString(),
      totalAmount: payment.totalAmount.toString(),
    };
  }
}
