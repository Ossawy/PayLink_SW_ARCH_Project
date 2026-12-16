import { Money } from '../../../shared/money/money.js';

const SUMMARY = `
  SELECT payments.id, payments.reference, payments.customer_id AS "customerId", services.biller_id AS "billerId",
    payments.status, payments.bill_amount AS "billAmount", payments.biller_reference AS "billerReference",
    payments.created_at AS "createdAt", payments.completed_at AS "completedAt"
  FROM payments JOIN biller_services AS services ON services.id = payments.service_id`;

const toSummary = (row) => ({ ...row, billAmount: new Money(row.billAmount) });

/** All SQL for payments and their history. Every method runs on the caller's transaction (tx). */
export class PaymentRepository {
  /** Creates an Initiated payment. The amounts and the fee rule come from the inquiry the customer saw. */
  async create(tx, payment) {
    const { rows: [saved] } = await tx.query(`
      INSERT INTO payments (reference, initiated_by_id, payer_wallet_id, agent_id, commission_amount,
        commission_policy_version, idempotency_key, request_fingerprint, status,
        inquiry_id, customer_id, service_id, fee_rule_id, fee_rule_version, promotion_id,
        bill_amount, service_fee, total_amount)
      SELECT $1, $2, $3, $4, $5, $6, $7, $8, 'Initiated',
        id, customer_id, service_id, fee_rule_id, fee_rule_version, promotion_id,
        bill_amount, quoted_fee, total_amount
      FROM bill_inquiries WHERE id = $9
      RETURNING id, reference, status
    `, [payment.reference, payment.initiatedById, payment.payerWalletId, payment.agentId ?? null,
      payment.commissionAmount?.toString() ?? '0', payment.commissionPolicyVersion ?? null,
      payment.idempotencyKey, payment.requestFingerprint, payment.inquiryId]);
    await this.#addHistory(tx, saved.id, null, 'Initiated', { reason: 'Payment created' });
    return saved;
  }

  /** Other transactions that want this payment wait until tx ends. */
  async lock(tx, reference) {
    const { rows: [payment] } = await tx.query(
      'SELECT id, reference, status FROM payments WHERE reference = $1 FOR UPDATE', [reference],
    );
    return payment ?? null;
  }

  /** Saves a new status and its history row. Lock the payment first. */
  async saveStatus(tx, payment, newStatus, change) {
    await tx.query(`
      UPDATE payments SET status = $2::varchar,
        completed_at = CASE WHEN $2::varchar = 'Completed' THEN CURRENT_TIMESTAMP END,
        biller_reference = COALESCE($3, biller_reference),
        failure_reason_code = COALESCE($4, failure_reason_code),
        failure_message = COALESCE($5, failure_message)
      WHERE id = $1
    `, [payment.id, newStatus, change.billerReference, change.reasonCode, change.customerMessage]);
    await this.#addHistory(tx, payment.id, payment.status, newStatus, change);
  }

  async #addHistory(tx, paymentId, previousState, newState, change) {
    await tx.query(`
      INSERT INTO payment_state_history (payment_id, sequence_number, previous_state, new_state,
        reason, reason_code, customer_message, provider_error_code)
      SELECT $1, COUNT(*) + 1, $2, $3, $4, $5, $6, $7 FROM payment_state_history WHERE payment_id = $1
    `, [paymentId, previousState, newState, change.reason, change.reasonCode, change.customerMessage,
      change.providerErrorCode]);
  }

  async history(tx, paymentId) {
    const { rows } = await tx.query(`
      SELECT previous_state AS "previousState", new_state AS "newState", reason, reason_code AS "reasonCode",
        customer_message AS "customerMessage", provider_error_code AS "providerErrorCode", created_at AS "createdAt"
      FROM payment_state_history WHERE payment_id = $1 ORDER BY sequence_number
    `, [paymentId]);
    return rows;
  }

  async findByReference(tx, reference) {
    const { rows: [row] } = await tx.query(`${SUMMARY} WHERE payments.reference = $1`, [reference]);
    return row ? toSummary(row) : null;
  }

  async findByBillerAndDay(tx, billerId, date) {
    const { rows } = await tx.query(`${SUMMARY}
      WHERE services.biller_id = $1 AND (payments.created_at AT TIME ZONE 'Africa/Cairo')::date = $2::date
      ORDER BY payments.created_at, payments.id`, [billerId, date]);
    return rows.map(toSummary);
  }
}
