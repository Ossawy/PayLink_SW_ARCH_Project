import { Dependencies, Logger } from '@nestjs/common';
import { OUTCOME_SOURCE } from '../../../shared/contracts/data-shapes.js';
import { CATALOG_PORT } from '../../../shared/contracts/ports.js';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { BillerGatewayFactory } from '../../biller-integration/index.js';
import { PaymentRepository } from '../adapters/payment.repository.js';
import { PaymentDispatcher } from './payment-dispatcher.js';
import { PaymentOutcomeService } from './payment-outcome.service.js';

/** Work that PayLink does later, without a request. */
@Dependencies(CATALOG_PORT, BillerGatewayFactory, PaymentRepository, PaymentOutcomeService, PaymentDispatcher, TransactionRunner)
export class PaymentJobs {
  logger = new Logger('PaymentJobs');

  constructor(catalog, billers, payments, outcomes, dispatcher, transactions) {
    this.catalog = catalog;
    this.billers = billers;
    this.payments = payments;
    this.outcomes = outcomes;
    this.dispatcher = dispatcher;
    this.transactions = transactions;
  }

  async run(now = new Date()) {
    let retry = await this.transactions.run((tx) => this.payments.takeDueRetry(tx, now));
    while (retry) {
      try {
        const { id, paymentReference, billerId, billerReference } = retry;
        const biller = await this.catalog.getBiller(billerId);
        const outcome = await this.billers.get(biller.adapterCode).queryStatus({ paymentReference, billerReference });
        await this.transactions.run((tx) => this.payments.saveRetryResult(tx, id, outcome));
        await this.outcomes.applyOutcome({ paymentReference, outcome, source: OUTCOME_SOURCE.STATUS_QUERY, evidenceId: id });
      } catch (error) {
        this.logger.error(`Could not ask again about ${retry.paymentReference}`, error.stack);
      }
      retry = await this.transactions.run((tx) => this.payments.takeDueRetry(tx, now));
    }
  }
}
