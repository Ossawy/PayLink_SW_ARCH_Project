import { Dependencies, Logger } from '@nestjs/common';
import { OUTCOME_TYPE, PAYMENT_STATUS } from '../../../shared/contracts/data-shapes.js';
import { CATALOG_PORT } from '../../../shared/contracts/ports.js';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { BillerGatewayFactory } from '../../biller-integration/index.js';
import { PaymentRepository } from '../adapters/payment.repository.js';
import { RequeryPaymentCommand } from './commands/requery-payment.command.js';
import { PaymentDispatcher } from './payment-dispatcher.js';
import { PaymentOutcomeService } from './payment-outcome.service.js';
import { PAYMENT_SETTINGS } from './payment-settings.js';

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

  onApplicationBootstrap() {
    if ((process.env.PAYMENT_JOBS_ENABLED ?? 'true').trim().toLowerCase() === 'false') return;
    this.timer = setInterval(() => {
      // Wait for the last run, so a slow biller does not start many runs together.
      this.running ??= this.#attempt('the payment jobs', () => this.run()).finally(() => { this.running = null; });
    }, PAYMENT_SETTINGS.jobsIntervalMs);
    this.timer.unref();
  }

  async beforeApplicationShutdown() {
    clearInterval(this.timer);
    await this.running;
  }

  async run(now = new Date()) {
    await this.#finishStuckPayments(now);
    let command = await this.#nextRequery(now);
    while (command) {
      await this.#attempt(command.retry.paymentReference, () => command.execute());
      command = await this.#nextRequery(now);
    }
  }

  /** After a crash, or when a callback never comes. The locks make this safe beside a normal request. */
  async #finishStuckPayments(now) {
    const since = new Date(now.getTime() - PAYMENT_SETTINGS.resultDeadlineMs);
    const stuck = await this.transactions.run((tx) => this.payments.findStuck(tx, since));
    for (const { reference, status } of stuck) {
      await this.#attempt(reference, () => (status === PAYMENT_STATUS.FUNDS_HELD
        ? this.dispatcher.send(reference) // the biller never got it
        : this.outcomes.applyOutcome({ // the biller may have it, so never send it again
          paymentReference: reference, outcome: { type: OUTCOME_TYPE.INDETERMINATE }, source: 'Deadline',
        })));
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
