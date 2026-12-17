const FIELDS = `id, payment_id AS "paymentId", recipient_id AS "recipientId",
  event_type AS "eventType", channel, destination_ref AS "destinationRef",
  template_key AS "templateKey", rendered_subject AS "renderedSubject",
  message_content AS "messageContent", status, retry_count AS "retryCount",
  first_attempt_at AS "firstAttemptAt", next_retry_at AS "nextRetryAt",
  last_error_code AS "lastErrorCode", last_error_message AS "lastErrorMessage",
  created_at AS "createdAt", delivered_at AS "deliveredAt"`;

/** Writes only notifications. Every query is parameterized and may run on a caller's tx. */
export class NotificationRepository {
  async insertPending(tx, notification) {
    const { rows: [row] } = await tx.query(`
      INSERT INTO notifications (
        payment_id, recipient_id, event_type, channel, destination_ref,
        template_key, rendered_subject, message_content, status, retry_count
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Pending', 0)
      ON CONFLICT (payment_id, recipient_id, event_type, channel) DO NOTHING
      RETURNING ${FIELDS}
    `, [
      notification.paymentId, notification.recipientId, notification.eventType, notification.channel,
      notification.destinationRef, notification.templateKey, notification.renderedSubject,
      notification.messageContent,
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

  async markAttemptFailed(tx, id, { now, code, message }) {
    const { rows: [row] } = await tx.query(`
      UPDATE notifications
      SET first_attempt_at = COALESCE(first_attempt_at, $2),
        last_error_code = $3, last_error_message = $4
      WHERE id = $1
      RETURNING ${FIELDS}
    `, [id, now, code, message]);
    return row ?? null;
  }
}
