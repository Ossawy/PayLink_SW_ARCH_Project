import { Dependencies } from '@nestjs/common';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { PaymentRepository } from '../adapters/payment.repository.js';

const notFound = () => new DomainError(ERROR_KINDS.NOT_FOUND, 'PAYMENT_NOT_FOUND', 'This payment does not exist.');

/** PaymentQueryPort: lets other modules read payments without using our tables. */
@Dependencies(TransactionRunner, PaymentRepository)
export class PaymentQueryService {
  constructor(transactions, payments) {
    this.transactions = transactions;
    this.payments = payments;
  }

  getByReference(reference) {
    return this.transactions.run((tx) => this.payments.findByReference(tx, reference));
  }

  async getStatus(reference, actor) {
    const payment = await this.transactions.run((tx) => this.payments.details(tx, reference));
    const ownerId = actor.role === 'Agent' ? payment?.agentId : payment?.customerId;
    if (ownerId !== actor.id) {
      throw notFound();
    }
    return payment;
  }

  list(user) {
    return this.transactions.run((tx) => this.payments.list(tx, user.id));
  }

  /** The payment and everything that happened to it. */
  getForSupport(reference) {
    return this.transactions.run(async (tx) => {
      const payment = await this.payments.findByReference(tx, reference);
      if (!payment) throw notFound();
      return { ...await this.payments.details(tx, reference), history: await this.payments.history(tx, payment.id) };
    });
  }

  findForReconciliation(billerId, date) {
    return this.transactions.run((tx) => this.payments.findByBillerAndDay(tx, billerId, date));
  }
}
