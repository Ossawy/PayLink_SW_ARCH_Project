-- Up Migration

-- An outbox row and its source must refer to the same payment.
ALTER TABLE notifications ADD UNIQUE (id, payment_id);
ALTER TABLE payment_retries ADD UNIQUE (id, payment_id);
ALTER TABLE biller_callbacks ADD UNIQUE (id, payment_id);

ALTER TABLE outbox_events
  DROP CONSTRAINT outbox_events_notification_id_fk,
  DROP CONSTRAINT outbox_events_payment_retry_id_fk,
  DROP CONSTRAINT outbox_events_callback_id_fk,
  ADD CONSTRAINT outbox_notification_payment_fk
    FOREIGN KEY (notification_id, payment_id) REFERENCES notifications(id, payment_id),
  ADD CONSTRAINT outbox_retry_payment_fk
    FOREIGN KEY (payment_retry_id, payment_id) REFERENCES payment_retries(id, payment_id),
  ADD CONSTRAINT outbox_callback_payment_fk
    FOREIGN KEY (callback_id, payment_id) REFERENCES biller_callbacks(id, payment_id);

-- Down Migration

ALTER TABLE outbox_events
  DROP CONSTRAINT outbox_notification_payment_fk,
  DROP CONSTRAINT outbox_retry_payment_fk,
  DROP CONSTRAINT outbox_callback_payment_fk,
  ADD CONSTRAINT outbox_events_notification_id_fk FOREIGN KEY (notification_id) REFERENCES notifications(id),
  ADD CONSTRAINT outbox_events_payment_retry_id_fk FOREIGN KEY (payment_retry_id) REFERENCES payment_retries(id),
  ADD CONSTRAINT outbox_events_callback_id_fk FOREIGN KEY (callback_id) REFERENCES biller_callbacks(id);

ALTER TABLE notifications DROP CONSTRAINT notifications_id_payment_id_key;
ALTER TABLE payment_retries DROP CONSTRAINT payment_retries_id_payment_id_key;
ALTER TABLE biller_callbacks DROP CONSTRAINT biller_callbacks_id_payment_id_key;
