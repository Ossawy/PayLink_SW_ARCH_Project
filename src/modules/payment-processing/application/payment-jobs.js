import { Dependencies, Logger } from '@nestjs/common';
import { CATALOG_PORT } from '../../../shared/contracts/ports.js';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { BillerGatewayFactory } from '../../biller-integration/index.js';
import { PaymentRepository } from '../adapters/payment.repository.js';
import { RequeryPaymentCommand } from './commands/requery-payment.command.js';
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
    let command = await this.#nextRequery(now);
    while (command) {
      await this.#attempt(command.retry.paymentReference, () => command.execute());
      command = await this.#nextRequery(now);
    }
  }

  async #nextRequery(now) {
    const retry = await this.transactions.run((tx) => this.payments.takeDueRetry(tx, now));
    return retry && new RequeryPaymentCommand(this, retry);
  }

  /** A problem with one payment must not stop the others. */
  async #attempt(reference, work) {
    try {
      await work();
    } catch (error) {
      this.logger.error(`Could not finish ${reference}`, error.stack);
    }
  }
}
