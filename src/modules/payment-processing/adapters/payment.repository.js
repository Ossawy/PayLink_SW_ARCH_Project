import { Money } from '../../../shared/money/money.js';

const SUMMARY = `
  SELECT payments.id, payments.reference, payments.customer_id AS "customerId", services.biller_id AS "billerId",
    payments.status, payments.bill_amount AS "billAmount", payments.biller_reference AS "billerReference",
    payments.created_at AS "createdAt", payments.completed_at AS "completedAt"
  FROM payments JOIN biller_services AS services ON services.id = payments.service_id`;

const PROCESSING = 'Your payment is still processing. Your money is held safely.';

const DETAILS = `
  SELECT reference, status, customer_id AS "customerId", agent_id AS "agentId", bill_amount AS "billAmount",
    service_fee AS "serviceFee", total_amount AS "totalAmount", failure_message AS reason,
    created_at AS "createdAt", completed_at AS "completedAt"
  FROM payments`;

function toDetails(payment) {
  const processing = ['FundsHeld', 'SentToBiller', 'Unknown'].includes(payment.status);
  return processing ? { ...payment, reason: PROCESSING } : payment;
}

const toSummary = (row) => ({ ...row, billAmount: new Money(row.billAmount) });

/** All SQL for payments and their history. Every method runs on the caller's transaction (tx). */
export class PaymentRepository {
  /**
   * Creates an Initiated payment with the amounts and the fee rule that the customer saw.
   * Returns null if the service is unavailable or the initiator already used the key.
   */
  async create(tx, payment) {
    const { rows: [saved] } = await tx.query(`
      INSERT INTO payments (reference, customer_id, initiated_by_id, payer_wallet_id, agent_id, commission_amount,
        commission_policy_version, idempotency_key, request_fingerprint, status,
        inquiry_id, service_id, fee_rule_id, fee_rule_version, promotion_id,
        bill_amount, service_fee, total_amount)
      SELECT $1, $2, $3, $4, $5, $6, $7, $8, $9, 'Initiated',
        i.id, i.service_id, i.fee_rule_id, i.fee_rule_version, i.promotion_id,
        i.bill_amount, i.quoted_fee, i.total_amount
      FROM bill_inquiries AS i
      JOIN biller_services AS s ON s.id = i.service_id
      JOIN billers AS b ON b.id = s.biller_id
      JOIN service_categories AS c ON c.id = s.category_id
      WHERE i.id = $10 AND s.active AND b.active AND c.active
      ON CONFLICT (initiated_by_id, idempotency_key) DO NOTHING
      RETURNING id, reference, status
    `, [payment.reference, payment.customerId, payment.initiatedById, payment.payerWalletId, payment.agentId ?? null,
      payment.commissionAmount?.toString() ?? '0', payment.commissionPolicyVersion ?? null,
      payment.idempotencyKey, payment.requestFingerprint, payment.inquiryId]);
    if (!saved) return null;
    await this.#addHistory(tx, saved.id, null, 'Initiated', { reason: 'Payment created' });
    return saved;
  }

  async findByKey(tx, initiatedById, idempotencyKey) {
    const { rows: [payment] } = await tx.query(`
      SELECT reference, request_fingerprint AS "requestFingerprint"
      FROM payments WHERE initiated_by_id = $1 AND idempotency_key = $2
    `, [initiatedById, idempotencyKey]);
    return payment;
  }

  /** What the fraud checks need to know about the customer's other payments. */
  async activity(tx, customerId, payment, inquiryId) {
    const { rows: [activity] } = await tx.query(`
      SELECT
        COALESCE(SUM(bill_amount) FILTER (WHERE counts AND id <> $2 AND created_at >= today), 0)::text AS "paidToday",
        (COUNT(*) FILTER (WHERE created_at > CURRENT_TIMESTAMP - INTERVAL '60 seconds'))::int AS "attemptsLast60s",
        COALESCE(BOOL_OR(counts AND id <> $2 AND inquiry_id = $3), FALSE) AS "billAlreadyPaid"
      FROM (
        SELECT *, status NOT IN ('Rejected', 'Failed', 'Refunded') AS counts,
          date_trunc('day', CURRENT_TIMESTAMP AT TIME ZONE 'Africa/Cairo') AT TIME ZONE 'Africa/Cairo' AS today
        FROM payments WHERE customer_id = $1
      ) AS customer_payments
    `, [customerId, payment.id, inquiryId]);
    return { ...activity, paidToday: new Money(activity.paidToday) };
  }

  /** The payment as the API shows it. */
  async details(tx, reference) {
    const { rows: [payment] } = await tx.query(`${DETAILS} WHERE reference = $1`, [reference]);
    return payment ? toDetails(payment) : null;
  }

  /** The newest 50 payments of this customer or agent. */
  async list(tx, userId) {
    const { rows } = await tx.query(`${DETAILS}
      WHERE customer_id = $1 OR agent_id = $1 ORDER BY created_at DESC, id LIMIT 50`, [userId]);
    return rows.map(toDetails);
  }

  /** Other transactions that want this payment wait until tx ends. */
  async lock(tx, reference) {
    const { rows: [payment] } = await tx.query(`
      SELECT id, reference, status, customer_id AS "customerId", payer_wallet_id AS "payerWalletId", agent_id AS "agentId",
        bill_amount AS "billAmount", service_fee AS "serviceFee", total_amount AS "totalAmount",
        commission_amount AS "commissionAmount"
      FROM payments WHERE reference = $1 FOR UPDATE
    `, [reference]);
    if (!payment) return null;
    return {
      ...payment,
      billAmount: new Money(payment.billAmount),
      serviceFee: new Money(payment.serviceFee),
      totalAmount: new Money(payment.totalAmount),
      commissionAmount: new Money(payment.commissionAmount),
    };
  }

  /** What the biller needs. Our fee is not included. */
  async billerRequest(tx, reference) {
    const { rows: [request] } = await tx.query(`
      SELECT services.biller_id AS "billerId", payments.reference AS "paymentReference",
        inquiries.account_reference AS "accountReference", payments.bill_amount AS "billAmount",
        inquiries.biller_inquiry_reference AS "billerInquiryReference"
      FROM payments
        JOIN bill_inquiries AS inquiries ON inquiries.id = payments.inquiry_id
        JOIN biller_services AS services ON services.id = payments.service_id
      WHERE payments.reference = $1
    `, [reference]);
    return { ...request, billAmount: new Money(request.billAmount) };
  }

  /** An "accepted" answer is not a result, but its reference helps us to ask again later. */
  async saveBillerReference(tx, payment, billerReference) {
    await tx.query('UPDATE payments SET biller_reference = COALESCE($2, biller_reference) WHERE id = $1', [payment.id, billerReference]);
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

  /**
   * The payment, its biller and its history from one query, so they always agree.
   * Two queries could see a change that finished between them.
   */
  async supportDetails(tx, reference) {
    const { rows: [payment] } = await tx.query(`
      SELECT payments.reference, payments.status, payments.customer_id AS "customerId", payments.agent_id AS "agentId",
        payments.bill_amount AS "billAmount", payments.service_fee AS "serviceFee", payments.total_amount AS "totalAmount",
        payments.failure_message AS reason, payments.created_at AS "createdAt", payments.completed_at AS "completedAt",
        services.biller_id AS "billerId",
        COALESCE((
          SELECT json_agg(json_build_object(
            'previousState', previous_state, 'newState', new_state, 'reason', reason, 'reasonCode', reason_code,
            'customerMessage', customer_message, 'providerErrorCode', provider_error_code, 'createdAt', created_at
          ) ORDER BY sequence_number)
          FROM payment_state_history WHERE payment_id = payments.id
        ), '[]') AS history
      FROM payments JOIN biller_services AS services ON services.id = payments.service_id
      WHERE payments.reference = $1
    `, [reference]);
    if (!payment) return null;
    const history = payment.history.map((change) => ({ ...change, createdAt: new Date(change.createdAt) }));
    return { ...toDetails(payment), history };
  }

  async history(tx, paymentId) {
    const { rows } = await tx.query(`
      SELECT previous_state AS "previousState", new_state AS "newState", reason, reason_code AS "reasonCode",
        customer_message AS "customerMessage", provider_error_code AS "providerErrorCode", created_at AS "createdAt"
      FROM payment_state_history WHERE payment_id = $1 ORDER BY sequence_number
    `, [paymentId]);
    return rows;
  }

  /** Saves when to ask the biller again. The times are in the database, so they survive a restart. */
  async saveRetries(tx, paymentId, delaysInMinutes) {
    await tx.query(`
      INSERT INTO payment_retries (payment_id, attempt_number, scheduled_at)
      SELECT $1, number, CURRENT_TIMESTAMP + minutes * INTERVAL '1 minute'
      FROM unnest($2::float[]) WITH ORDINALITY AS delays (minutes, number)
    `, [paymentId, delaysInMinutes]);
  }

  /** Takes one due attempt of a payment that is still Unknown. SKIP LOCKED gives each worker a different one. */
  async takeDueRetry(tx, now) {
    const { rows: [retry] } = await tx.query(`
      UPDATE payment_retries SET executed_at = $1
      FROM payments JOIN biller_services AS services ON services.id = payments.service_id
      WHERE payments.id = payment_retries.payment_id AND payment_retries.id = (
        SELECT retries.id FROM payment_retries AS retries JOIN payments ON payments.id = retries.payment_id
        WHERE retries.executed_at IS NULL AND retries.scheduled_at <= $1 AND payments.status = 'Unknown'
        ORDER BY retries.scheduled_at LIMIT 1
        FOR UPDATE OF retries SKIP LOCKED
      )
      RETURNING payment_retries.id, payments.reference AS "paymentReference", services.biller_id AS "billerId",
        payments.biller_reference AS "billerReference"
    `, [now]);
    return retry ?? null;
  }

  async saveRetryResult(tx, retryId, { type, ...details }) {
    await tx.query('UPDATE payment_retries SET outcome_type = $2, outcome_details = $3 WHERE id = $1', [retryId, type, details]);
  }

  /** Payments that did not change since that time, although they were waiting for their next step. */
  async findStuck(tx, since) {
    const { rows } = await tx.query(`
      SELECT reference, status FROM payments
      WHERE status IN ('FundsHeld', 'SentToBiller')
        AND (SELECT MAX(created_at) FROM payment_state_history WHERE payment_id = payments.id) < $1
      ORDER BY created_at
    `, [since]);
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
