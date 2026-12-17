import { Dependencies } from '@nestjs/common';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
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

  findForReconciliation(billerId, date) {
    return this.transactions.run((tx) => this.payments.findByBillerAndDay(tx, billerId, date));
  }
}
