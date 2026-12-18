/** Parameterized SQL access for outbox_events (sole writer: Outbox / Events). */
export class OutboxRepository {
  async insert(tx, { event, now = new Date() }) {
    const paymentId = event.payload?.paymentId ?? null;
    await tx.query(`
      INSERT INTO outbox_events (
        payment_id, event_key, event_type, payload, status, attempt_count, available_at
      )
      VALUES ($1, $2, $3, $4::jsonb, 'Pending', 0, $5)
      ON CONFLICT (event_key) DO NOTHING
    `, [paymentId, event.eventId, event.type, JSON.stringify(event), now]);
  }

  async claimBatch(tx, { limit = 20, claimToken, leaseUntil, now = new Date() }) {
    const { rows } = await tx.query(`
      UPDATE outbox_events
      SET status = 'Claimed',
        claim_token = $2,
        claimed_until = $3,
        attempt_count = attempt_count + 1
      WHERE id IN (
        SELECT id FROM outbox_events
        WHERE (status = 'Pending' AND available_at <= $1)
          OR (status = 'Claimed' AND claimed_until <= $1)
        ORDER BY available_at, created_at, id
        LIMIT $4
        FOR UPDATE SKIP LOCKED
      )
      RETURNING id, event_key AS "eventKey", event_type AS "eventType", payload,
        status, attempt_count AS "attemptCount", claim_token AS "claimToken"
    `, [now, claimToken, leaseUntil, limit]);
    return rows;
  }

  async markProcessed(tx, { id, claimToken, now = new Date() }) {
    await tx.query(`
      UPDATE outbox_events
      SET status = 'Processed',
        claim_token = NULL,
        claimed_until = NULL,
        processed_at = $3,
        last_error = NULL
      WHERE id = $1 AND claim_token = $2
    `, [id, claimToken, now]);
  }

  async releaseForRetry(tx, { id, claimToken, nextAvailableAt, error }) {
    await tx.query(`
      UPDATE outbox_events
      SET status = 'Pending',
        claim_token = NULL,
        claimed_until = NULL,
        available_at = $3,
        last_error = $4
      WHERE id = $1 AND claim_token = $2
    `, [id, claimToken, nextAvailableAt, error]);
  }

  async markNeedsReview(tx, { id, claimToken, error }) {
    await tx.query(`
      UPDATE outbox_events
      SET status = 'NeedsReview',
        claim_token = NULL,
        claimed_until = NULL,
        last_error = $3
      WHERE id = $1 AND claim_token = $2
    `, [id, claimToken, error]);
  }
}
