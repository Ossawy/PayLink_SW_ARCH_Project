import { randomBytes } from 'node:crypto';
import { Dependencies } from '@nestjs/common';
import { PAYMENT_STATUS } from '../../../shared/contracts/data-shapes.js';
import { ACCOUNTS_PORT, FEES_PORT, FRAUD_PORT, WALLET_PORT } from '../../../shared/contracts/ports.js';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { InquiryRepository } from '../adapters/inquiry.repository.js';
import { PaymentRepository } from '../adapters/payment.repository.js';
import { changePaymentStatus } from './change-payment-status.js';
import { PaymentDispatcher } from './payment-dispatcher.js';

/** Creates a payment once, checks it, holds the money, and then sends it to the biller. */
@Dependencies(ACCOUNTS_PORT, FRAUD_PORT, WALLET_PORT, FEES_PORT, InquiryRepository, PaymentRepository, TransactionRunner, PaymentDispatcher)
export class CreatePaymentService {
  constructor(accounts, fraud, wallet, fees, inquiries, payments, transactions, dispatcher) {
    this.accounts = accounts;
    this.fraud = fraud;
    this.wallet = wallet;
    this.fees = fees;
    this.inquiries = inquiries;
    this.payments = payments;
    this.transactions = transactions;
    this.dispatcher = dispatcher;
  }

  /** The customer's wallet always pays. user is that customer, or an agent who pays for them. */
  async create({ user, customerId, inquiryId, idempotencyKey }) {
    if (!idempotencyKey?.trim() || idempotencyKey.length > 255) {
      throw new DomainError(ERROR_KINDS.INVALID, 'IDEMPOTENCY_KEY_REQUIRED', 'Send an Idempotency-Key header of 1 to 255 characters.');
    }
    const inquiry = await this.transactions.run((tx) => this.inquiries.find(tx, inquiryId));
    if (inquiry?.customerId !== user.id) {
      throw new DomainError(ERROR_KINDS.NOT_FOUND, 'INQUIRY_NOT_FOUND', 'This inquiry does not exist. Please ask for the bill again.');
    }

    // Only saved here. The agent receives it when the payment completes.
    const commission = user.role === 'Agent' ? await this.fees.commissionFor(inquiry.serviceFee) : null;

    // Everything below is saved together, or not at all.
    const reference = await this.transactions.run(async (tx) => {
      // The lock makes other payments of this customer wait, so the limits stay correct.
      const account = await this.accounts.getAccount(tx, customerId, { lock: true });
      if (account?.role !== 'Customer') {
        throw new DomainError(ERROR_KINDS.NOT_FOUND, 'CUSTOMER_NOT_FOUND', 'This customer does not exist.');
      }

      const requestFingerprint = `${customerId}:${inquiryId}`;
      const payment = await this.payments.create(tx, {
        reference: `PL-${randomBytes(8).toString('hex').toUpperCase()}`,
        customerId, initiatedById: user.id, payerWalletId: account.walletId, inquiryId, idempotencyKey, requestFingerprint,
        agentId: commission && user.id, commissionAmount: commission?.amount, commissionPolicyVersion: commission?.policyVersion,
      });
      const saved = payment ?? await this.#findRepeated(tx, user.id, idempotencyKey, requestFingerprint);
      if (payment) {
        await this.#checkAndHold(tx, payment, account, inquiry);
      }
      return saved.reference;
    });

    const payment = await this.#details(reference);
    if (payment.status !== PAYMENT_STATUS.FUNDS_HELD) return payment;
    await this.dispatcher.send(reference);
    return this.#details(reference);
  }

  #details(reference) {
    return this.transactions.run((tx) => this.payments.details(tx, reference));
  }

  async #findRepeated(tx, userId, idempotencyKey, requestFingerprint) {
    const first = await this.payments.findByKey(tx, userId, idempotencyKey);
    if (!first) {
      throw new DomainError(ERROR_KINDS.NOT_FOUND, 'SERVICE_NOT_AVAILABLE', 'Service is unavailable.');
    }
    if (first.requestFingerprint !== requestFingerprint) {
      throw new DomainError(ERROR_KINDS.CONFLICT, 'IDEMPOTENCY_KEY_REUSED', 'This Idempotency-Key was already used for a different payment.');
    }
    return first;
  }

  async #checkAndHold(tx, payment, account, inquiry) {
    const { billAlreadyPaid, paidToday, attemptsLast60s } = await this.payments.activity(tx, account.id, payment, inquiry.id);
    if (billAlreadyPaid) {
      throw new DomainError(ERROR_KINDS.CONFLICT, 'BILL_ALREADY_SUBMITTED', 'You already have a payment for this bill.');
    }

    const refusal = await this.#findRefusal(tx, payment, inquiry, {
      account, amount: inquiry.billAmount, paidToday, attemptsLast60s, now: new Date(),
    });
    if (refusal) {
      await changePaymentStatus(this.payments, tx, payment.reference, 'reject', {
        reason: 'Payment refused before contacting the biller', reasonCode: refusal.reasonCode, customerMessage: refusal.message,
      });
    } else {
      await changePaymentStatus(this.payments, tx, payment.reference, 'holdFunds', { reason: 'Bill and fee held in the wallet' });
    }
  }

  /** A refusal is saved as Rejected. Any other error rolls everything back. */
  async #findRefusal(tx, payment, inquiry, fraudInput) {
    const check = await this.fraud.evaluate(tx, fraudInput);
    if (!check.approved) return check;
    try {
      await this.wallet.hold(tx, {
        paymentId: payment.id, walletId: fraudInput.account.walletId, amount: inquiry.totalAmount, reason: `Hold for ${payment.reference}`,
      });
      return null;
    } catch (error) {
      if (error.code !== 'INSUFFICIENT_FUNDS') throw error;
      return { reasonCode: error.code, message: error.message };
    }
  }
}
