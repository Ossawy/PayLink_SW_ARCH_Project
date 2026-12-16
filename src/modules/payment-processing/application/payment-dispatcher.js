import { Dependencies } from '@nestjs/common';
import { CATALOG_PORT } from '../../../shared/contracts/ports.js';
import { PAYMENT_STATUS } from '../../../shared/contracts/data-shapes.js';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { BillerGatewayFactory } from '../../biller-integration/index.js';
import { PaymentRepository } from '../adapters/payment.repository.js';
import { changePaymentStatus } from './change-payment-status.js';
import { PaymentOutcomeService } from './payment-outcome.service.js';

/** Sends a payment to its biller, once. */
@Dependencies(CATALOG_PORT, BillerGatewayFactory, PaymentRepository, PaymentOutcomeService, TransactionRunner)
export class PaymentDispatcher {
  constructor(catalog, billers, payments, outcomes, transactions) {
    this.catalog = catalog;
    this.billers = billers;
    this.payments = payments;
    this.outcomes = outcomes;
    this.transactions = transactions;
  }

  async send(reference) {
    const { billerId, ...request } = await this.transactions.run((tx) => this.payments.billerRequest(tx, reference));
    const biller = await this.catalog.getBiller(billerId);
    const gateway = this.billers.get(biller.adapterCode);

    // Saved before the call. If PayLink stops now, we know the biller may have the payment.
    const isOurs = await this.transactions.run(async (tx) => {
      const payment = await this.payments.lock(tx, reference);
      if (payment.status !== PAYMENT_STATUS.FUNDS_HELD) return false; // another request already sent it
      await changePaymentStatus(this.payments, tx, reference, 'sendToBiller', { reason: 'Sending to the biller' });
      return true;
    });
    if (!isOurs) return;

    // No transaction is open here, because a biller can take 10 seconds to answer.
    const outcome = await gateway.submitPayment(request);
    await this.outcomes.applyOutcome({ paymentReference: reference, outcome, source: 'LiveAnswer' });
  }
}
