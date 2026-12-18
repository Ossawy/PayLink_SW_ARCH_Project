const FIELDS = `id, payment_id AS "paymentId", recipient_id AS "recipientId",
  event_type AS "eventType", channel, destination_ref AS "destinationRef",
  template_key AS "templateKey", rendered_subject AS "renderedSubject",
  message_content AS "messageContent", status, retry_count AS "retryCount",
  first_attempt_at AS "firstAttemptAt", next_retry_at AS "nextRetryAt",
  last_error_code AS "lastErrorCode", last_error_message AS "lastErrorMessage",
  created_at AS "createdAt", delivered_at AS "deliveredAt"`;

const LIST_FIELDS = `notifications.id, notifications.payment_id AS "paymentId",
  payments.reference AS "paymentReference", notifications.recipient_id AS "recipientId",
  notifications.event_type AS "eventType", notifications.channel,
  notifications.destination_ref AS "destinationRef", notifications.template_key AS "templateKey",
  notifications.rendered_subject AS "renderedSubject", notifications.message_content AS "messageContent",
  notifications.status, notifications.retry_count AS "retryCount",
  notifications.first_attempt_at AS "firstAttemptAt", notifications.next_retry_at AS "nextRetryAt",
  notifications.last_error_code AS "lastErrorCode", notifications.last_error_message AS "lastErrorMessage",
  notifications.created_at AS "createdAt", notifications.delivered_at AS "deliveredAt"`;

/** Writes only notifications. Every query is parameterized and may run on a caller's tx. */
export class NotificationRepository {
  async insertPending(tx, notification) {
    const { rows: [row] } = await tx.query(`
      INSERT INTO notifications (
        payment_id, recipient_id, event_type, channel, destination_ref,
        template_key, rendered_subject, message_content, status, retry_count, next_retry_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Pending', 0, $9)
      ON CONFLICT (payment_id, recipient_id, event_type, channel) DO NOTHING
      RETURNING ${FIELDS}
    `, [
      notification.paymentId, notification.recipientId, notification.eventType, notification.channel,
      notification.destinationRef, notification.templateKey, notification.renderedSubject,
      notification.messageContent, notification.nextRetryAt,
    ]);
    return row ?? null;
  }

  async markDelivered(tx, id, { now, retryCount = 0 }) {
    const { rows: [row] } = await tx.query(`
      UPDATE notifications
      SET status = 'Delivered', retry_count = $3, delivered_at = $2, next_retry_at = NULL,
        first_attempt_at = COALESCE(first_attempt_at, $2),
        last_error_code = NULL, last_error_message = NULL
      WHERE id = $1
      RETURNING ${FIELDS}
    `, [id, now, retryCount]);
    return row ?? null;
  }

  async recordFailure(tx, id, { now, status, retryCount, nextRetryAt, code, message }) {
    const { rows: [row] } = await tx.query(`
      UPDATE notifications
      SET status = $2, retry_count = $3, next_retry_at = $4,
        first_attempt_at = COALESCE(first_attempt_at, $5),
        last_error_code = $6, last_error_message = $7
      WHERE id = $1
      RETURNING ${FIELDS}
    `, [id, status, retryCount, nextRetryAt, now, code, message]);
    return row ?? null;
  }

  /**
   * Claims one due notification with a short lease, optionally for a specific row.
   * The provider call happens after commit, so a second worker cannot pick the same
   * row at the same time. New rows start due and immediate delivery uses this path too.
   */
  async claimDue(tx, now, leaseUntil, id = null) {
    const { rows: [row] } = await tx.query(`
      UPDATE notifications SET next_retry_at = $2
      WHERE id = (
        SELECT id FROM notifications
        WHERE status = 'Pending' AND next_retry_at IS NOT NULL AND next_retry_at <= $1
          AND ($3::uuid IS NULL OR id = $3)
        ORDER BY next_retry_at, id
        LIMIT 1
        FOR UPDATE SKIP LOCKED
      )
      RETURNING ${FIELDS}
    `, [now, leaseUntil, id]);
    return row ?? null;
  }

  async list(tx, { status, channel, paymentId, limit }) {
    const { rows } = await tx.query(`
      SELECT ${LIST_FIELDS}
      FROM notifications JOIN payments ON payments.id = notifications.payment_id
      WHERE ($1::text IS NULL OR notifications.status = $1)
        AND ($2::text IS NULL OR notifications.channel = $2)
        AND ($3::uuid IS NULL OR notifications.payment_id = $3)
      ORDER BY notifications.created_at DESC, notifications.id DESC
      LIMIT $4
    `, [status, channel, paymentId, limit]);
    return rows;
  }
}
