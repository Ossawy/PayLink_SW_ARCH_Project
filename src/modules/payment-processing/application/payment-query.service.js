import { Dependencies } from '@nestjs/common';
import { CATALOG_PORT } from '../../../shared/contracts/ports.js';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { PaymentRepository } from '../adapters/payment.repository.js';

const notFound = () => new DomainError(ERROR_KINDS.NOT_FOUND, 'PAYMENT_NOT_FOUND', 'This payment does not exist.');

/** PaymentQueryPort: lets other modules read payments without using our tables. */
@Dependencies(TransactionRunner, PaymentRepository, CATALOG_PORT)
export class PaymentQueryService {
  constructor(transactions, payments, catalog) {
    this.transactions = transactions;
    this.payments = payments;
    this.catalog = catalog;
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

  /** The payment, its biller and everything that happened to it. */
  async getForSupport(reference) {
    const { billerId, ...payment } = await this.transactions.run(async (tx) => {
      const found = await this.payments.findByReference(tx, reference);
      if (!found) throw notFound();
      const history = await this.payments.history(tx, found.id);
      return { ...await this.payments.details(tx, reference), billerId: found.billerId, history };
    });
    const { name } = await this.catalog.getBiller(billerId);
    return { ...payment, biller: { id: billerId, name } };
  }

  findForReconciliation(billerId, date) {
    return this.transactions.run((tx) => this.payments.findByBillerAndDay(tx, billerId, date));
  }
}
