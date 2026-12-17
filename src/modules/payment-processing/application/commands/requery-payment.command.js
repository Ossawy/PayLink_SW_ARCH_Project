import { OUTCOME_SOURCE } from '../../../../shared/contracts/data-shapes.js';

/**
 * One saved request to ask a biller about an Unknown payment (Command pattern).
 * The database keeps it until its time comes. It only asks: it never sends the payment again.
 */
export class RequeryPaymentCommand {
  constructor({ catalog, billers, payments, outcomes, transactions }, retry) {
    Object.assign(this, { catalog, billers, payments, outcomes, transactions, retry });
  }

  async execute() {
    const { id, paymentReference, billerId, billerReference } = this.retry;
    const biller = await this.catalog.getBiller(billerId);
    const outcome = await this.billers.get(biller.adapterCode).queryStatus({ paymentReference, billerReference });

    await this.transactions.run((tx) => this.payments.saveRetryResult(tx, id, outcome));
    await this.outcomes.applyOutcome({ paymentReference, outcome, source: OUTCOME_SOURCE.STATUS_QUERY, evidenceId: id });
  }
}
