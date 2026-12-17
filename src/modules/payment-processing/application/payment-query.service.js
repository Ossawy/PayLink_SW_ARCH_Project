import { Dependencies } from '@nestjs/common';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { PaymentRepository } from '../adapters/payment.repository.js';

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
      throw new DomainError(ERROR_KINDS.NOT_FOUND, 'PAYMENT_NOT_FOUND', 'This payment does not exist.');
    }
    return payment;
  }

  findForReconciliation(billerId, date) {
    return this.transactions.run((tx) => this.payments.findByBillerAndDay(tx, billerId, date));
  }
}
