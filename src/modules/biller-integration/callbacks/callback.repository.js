/** SQL for TopUpNet callback receipts. Every method runs on the caller's transaction. */
export class CallbackRepository {
  async findTopUpNetBillerId(tx) {
    const { rows: [row] } = await tx.query("SELECT id FROM billers WHERE code = 'TOPUPNET'");
    return row?.id ?? null;
  }

  async save(tx, receipt) {
    const { rows: [{ id }] } = await tx.query(`
      INSERT INTO biller_callbacks (biller_id, payment_id, external_event_id, external_reference,
        deduplication_key, authentication_result, is_canonical, outcome_type, normalized_outcome,
        provider_error_code, processing_result, received_at, processed_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING id
    `, [receipt.billerId, receipt.paymentId, receipt.externalEventId, receipt.externalReference,
      receipt.deduplicationKey, receipt.authenticationResult, receipt.isCanonical, receipt.outcomeType,
      receipt.normalizedOutcome, receipt.providerErrorCode, receipt.processingResult,
      receipt.receivedAt, receipt.processedAt]);
    return id;
  }

  async findCanonicalByPayment(tx, paymentId) {
    const { rows: [row] } = await tx.query(`
      SELECT id, processing_result AS "processingResult", normalized_outcome AS "normalizedOutcome"
      FROM biller_callbacks
      WHERE payment_id = $1 AND is_canonical
    `, [paymentId]);
    return row ?? null;
  }

  /** Only one delivery may process a canonical receipt at a time. */
  async claimReceived(tx, id) {
    const { rowCount } = await tx.query(`
      UPDATE biller_callbacks SET processing_result = 'Processing'
      WHERE id = $1 AND processing_result = 'Received'
    `, [id]);
    return rowCount === 1;
  }

  /** A failed attempt puts the receipt back so a redelivery can resume it. */
  async releaseClaim(tx, id) {
    await tx.query(`
      UPDATE biller_callbacks SET processing_result = 'Received'
      WHERE id = $1 AND processing_result = 'Processing'
    `, [id]);
  }

  async markProcessed(tx, id, result, at) {
    await tx.query(`
      UPDATE biller_callbacks SET processing_result = $2, processed_at = $3
      WHERE id = $1 AND processing_result IN ('Received', 'Processing')
    `, [id, result, at]);
  }
}
