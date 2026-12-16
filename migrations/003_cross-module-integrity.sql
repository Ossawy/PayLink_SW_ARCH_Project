-- Up Migration

ALTER TABLE ledger_entries
  ADD CONSTRAINT ledger_entries_payment_id_fk FOREIGN KEY (payment_id) REFERENCES payments(id);

ALTER TABLE fund_holds
  ADD CONSTRAINT fund_holds_payment_id_fk FOREIGN KEY (payment_id) REFERENCES payments(id);

ALTER TABLE fee_rules
  ADD CONSTRAINT fee_rules_category_id_fk FOREIGN KEY (category_id) REFERENCES service_categories(id);

ALTER TABLE promotions
  ADD CONSTRAINT promotions_biller_id_fk FOREIGN KEY (biller_id) REFERENCES billers(id);

ALTER TABLE payment_financial_records
  ADD CONSTRAINT payment_financial_records_payment_id_fk FOREIGN KEY (payment_id) REFERENCES payments(id),
  ADD CONSTRAINT payment_financial_records_commission_ledger_entry_id_fk FOREIGN KEY (commission_ledger_entry_id) REFERENCES ledger_entries(id);

ALTER TABLE audit_logs
  ADD CONSTRAINT audit_logs_actor_id_fk FOREIGN KEY (actor_id) REFERENCES users(id),
  ADD CONSTRAINT audit_logs_ledger_entry_id_fk FOREIGN KEY (ledger_entry_id) REFERENCES ledger_entries(id),
  ADD CONSTRAINT audit_logs_financial_record_id_fk FOREIGN KEY (financial_record_id) REFERENCES payment_financial_records(id);

ALTER TABLE bill_inquiries
  ADD CONSTRAINT bill_inquiries_customer_id_fk FOREIGN KEY (customer_id) REFERENCES users(id),
  ADD CONSTRAINT bill_inquiries_service_id_fk FOREIGN KEY (service_id) REFERENCES biller_services(id),
  ADD CONSTRAINT bill_inquiries_promotion_id_fk FOREIGN KEY (promotion_id) REFERENCES promotions(id),
  ADD CONSTRAINT bill_inquiries_fee_rule_id_fk FOREIGN KEY (fee_rule_id, fee_rule_version) REFERENCES fee_rules(id, version);

ALTER TABLE payments
  ADD CONSTRAINT payments_customer_id_fk FOREIGN KEY (customer_id) REFERENCES users(id),
  ADD CONSTRAINT payments_initiated_by_id_fk FOREIGN KEY (initiated_by_id) REFERENCES users(id),
  ADD CONSTRAINT payments_payer_wallet_id_fk FOREIGN KEY (payer_wallet_id) REFERENCES wallets(id),
  ADD CONSTRAINT payments_agent_id_fk FOREIGN KEY (agent_id) REFERENCES users(id),
  ADD CONSTRAINT payments_service_id_fk FOREIGN KEY (service_id) REFERENCES biller_services(id),
  ADD CONSTRAINT payments_promotion_id_fk FOREIGN KEY (promotion_id) REFERENCES promotions(id),
  ADD CONSTRAINT payments_fee_rule_id_fk FOREIGN KEY (fee_rule_id, fee_rule_version) REFERENCES fee_rules(id, version);

ALTER TABLE biller_callbacks
  ADD CONSTRAINT biller_callbacks_biller_id_fk FOREIGN KEY (biller_id) REFERENCES billers(id),
  ADD CONSTRAINT biller_callbacks_payment_id_fk FOREIGN KEY (payment_id) REFERENCES payments(id);

ALTER TABLE notifications
  ADD CONSTRAINT notifications_payment_id_fk FOREIGN KEY (payment_id) REFERENCES payments(id),
  ADD CONSTRAINT notifications_recipient_id_fk FOREIGN KEY (recipient_id) REFERENCES users(id);

ALTER TABLE settlement_records
  ADD CONSTRAINT settlement_records_biller_id_fk FOREIGN KEY (biller_id) REFERENCES billers(id);

ALTER TABLE reconciliation_reports
  ADD CONSTRAINT reconciliation_reports_biller_id_fk FOREIGN KEY (biller_id) REFERENCES billers(id);

ALTER TABLE reconciliation_results
  ADD CONSTRAINT reconciliation_results_payment_id_fk FOREIGN KEY (payment_id) REFERENCES payments(id);

ALTER TABLE outbox_events
  ADD CONSTRAINT outbox_events_payment_id_fk FOREIGN KEY (payment_id) REFERENCES payments(id),
  ADD CONSTRAINT outbox_events_callback_id_fk FOREIGN KEY (callback_id) REFERENCES biller_callbacks(id),
  ADD CONSTRAINT outbox_events_payment_retry_id_fk FOREIGN KEY (payment_retry_id) REFERENCES payment_retries(id),
  ADD CONSTRAINT outbox_events_notification_id_fk FOREIGN KEY (notification_id) REFERENCES notifications(id);

CREATE UNIQUE INDEX ledger_one_payment_movement_idx
  ON ledger_entries (payment_id, movement_type)
  WHERE payment_id IS NOT NULL;
CREATE UNIQUE INDEX ledger_one_topup_credit_idx
  ON ledger_entries (wallet_topup_id)
  WHERE movement_type = 'WalletTopUp';
CREATE UNIQUE INDEX ledger_one_hold_resolution_idx
  ON ledger_entries (payment_id)
  WHERE movement_type IN ('HoldCapture', 'HoldRelease');
CREATE UNIQUE INDEX biller_callbacks_canonical_key_idx
  ON biller_callbacks (biller_id, deduplication_key)
  WHERE is_canonical;
CREATE INDEX payments_customer_id_created_at_idx ON payments (customer_id, created_at);
CREATE INDEX payments_initiated_by_id_created_at_idx ON payments (initiated_by_id, created_at);
CREATE INDEX payments_payer_wallet_id_created_at_idx ON payments (payer_wallet_id, created_at);
CREATE INDEX payments_status_created_at_idx ON payments (status, created_at);
CREATE INDEX payments_service_id_created_at_idx ON payments (service_id, created_at);
CREATE INDEX ledger_entries_wallet_id_created_at_idx ON ledger_entries (wallet_id, created_at);
CREATE INDEX payment_retries_scheduled_at_idx ON payment_retries (scheduled_at);
CREATE INDEX biller_callbacks_biller_id_external_reference_idx ON biller_callbacks (biller_id, external_reference);
CREATE INDEX notifications_status_next_retry_at_idx ON notifications (status, next_retry_at);
CREATE INDEX outbox_events_status_available_at_idx ON outbox_events (status, available_at);
CREATE INDEX outbox_events_status_claimed_until_idx ON outbox_events (status, claimed_until);
CREATE INDEX outbox_events_payment_id_event_type_idx ON outbox_events (payment_id, event_type);
CREATE INDEX settlement_records_biller_id_settlement_date_idx ON settlement_records (biller_id, settlement_date);
CREATE INDEX reconciliation_reports_biller_id_report_date_idx ON reconciliation_reports (biller_id, report_date);
CREATE INDEX audit_logs_entity_type_entity_reference_created_at_idx ON audit_logs (entity_type, entity_reference, created_at);

CREATE FUNCTION reject_history_change() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% is append-only', TG_TABLE_NAME USING ERRCODE = '55000';
END;
$$;

CREATE TRIGGER ledger_entries_append_only
  BEFORE UPDATE OR DELETE ON ledger_entries
  FOR EACH ROW EXECUTE FUNCTION reject_history_change();

CREATE TRIGGER payment_financial_records_append_only
  BEFORE UPDATE OR DELETE ON payment_financial_records
  FOR EACH ROW EXECUTE FUNCTION reject_history_change();

CREATE TRIGGER payment_state_history_append_only
  BEFORE UPDATE OR DELETE ON payment_state_history
  FOR EACH ROW EXECUTE FUNCTION reject_history_change();

CREATE TRIGGER audit_logs_append_only
  BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION reject_history_change();

-- Down Migration

DROP TRIGGER ledger_entries_append_only ON ledger_entries;
DROP TRIGGER payment_financial_records_append_only ON payment_financial_records;
DROP TRIGGER payment_state_history_append_only ON payment_state_history;
DROP TRIGGER audit_logs_append_only ON audit_logs;
DROP FUNCTION reject_history_change();
DROP INDEX payments_customer_id_created_at_idx;
DROP INDEX payments_initiated_by_id_created_at_idx;
DROP INDEX payments_payer_wallet_id_created_at_idx;
DROP INDEX payments_status_created_at_idx;
DROP INDEX payments_service_id_created_at_idx;
DROP INDEX ledger_entries_wallet_id_created_at_idx;
DROP INDEX payment_retries_scheduled_at_idx;
DROP INDEX biller_callbacks_biller_id_external_reference_idx;
DROP INDEX notifications_status_next_retry_at_idx;
DROP INDEX outbox_events_status_available_at_idx;
DROP INDEX outbox_events_status_claimed_until_idx;
DROP INDEX outbox_events_payment_id_event_type_idx;
DROP INDEX settlement_records_biller_id_settlement_date_idx;
DROP INDEX reconciliation_reports_biller_id_report_date_idx;
DROP INDEX audit_logs_entity_type_entity_reference_created_at_idx;
DROP INDEX ledger_one_payment_movement_idx;
DROP INDEX ledger_one_topup_credit_idx;
DROP INDEX ledger_one_hold_resolution_idx;
DROP INDEX biller_callbacks_canonical_key_idx;

ALTER TABLE outbox_events DROP CONSTRAINT outbox_events_notification_id_fk;
ALTER TABLE outbox_events DROP CONSTRAINT outbox_events_payment_retry_id_fk;
ALTER TABLE outbox_events DROP CONSTRAINT outbox_events_callback_id_fk;
ALTER TABLE outbox_events DROP CONSTRAINT outbox_events_payment_id_fk;
ALTER TABLE reconciliation_results DROP CONSTRAINT reconciliation_results_payment_id_fk;
ALTER TABLE reconciliation_reports DROP CONSTRAINT reconciliation_reports_biller_id_fk;
ALTER TABLE settlement_records DROP CONSTRAINT settlement_records_biller_id_fk;
ALTER TABLE notifications DROP CONSTRAINT notifications_recipient_id_fk;
ALTER TABLE notifications DROP CONSTRAINT notifications_payment_id_fk;
ALTER TABLE biller_callbacks DROP CONSTRAINT biller_callbacks_payment_id_fk;
ALTER TABLE biller_callbacks DROP CONSTRAINT biller_callbacks_biller_id_fk;
ALTER TABLE payments DROP CONSTRAINT payments_fee_rule_id_fk;
ALTER TABLE payments DROP CONSTRAINT payments_promotion_id_fk;
ALTER TABLE payments DROP CONSTRAINT payments_service_id_fk;
ALTER TABLE payments DROP CONSTRAINT payments_agent_id_fk;
ALTER TABLE payments DROP CONSTRAINT payments_payer_wallet_id_fk;
ALTER TABLE payments DROP CONSTRAINT payments_initiated_by_id_fk;
ALTER TABLE payments DROP CONSTRAINT payments_customer_id_fk;
ALTER TABLE bill_inquiries DROP CONSTRAINT bill_inquiries_fee_rule_id_fk;
ALTER TABLE bill_inquiries DROP CONSTRAINT bill_inquiries_promotion_id_fk;
ALTER TABLE bill_inquiries DROP CONSTRAINT bill_inquiries_service_id_fk;
ALTER TABLE bill_inquiries DROP CONSTRAINT bill_inquiries_customer_id_fk;
ALTER TABLE audit_logs DROP CONSTRAINT audit_logs_financial_record_id_fk;
ALTER TABLE audit_logs DROP CONSTRAINT audit_logs_ledger_entry_id_fk;
ALTER TABLE audit_logs DROP CONSTRAINT audit_logs_actor_id_fk;
ALTER TABLE payment_financial_records DROP CONSTRAINT payment_financial_records_commission_ledger_entry_id_fk;
ALTER TABLE payment_financial_records DROP CONSTRAINT payment_financial_records_payment_id_fk;
ALTER TABLE promotions DROP CONSTRAINT promotions_biller_id_fk;
ALTER TABLE fee_rules DROP CONSTRAINT fee_rules_category_id_fk;
ALTER TABLE fund_holds DROP CONSTRAINT fund_holds_payment_id_fk;
ALTER TABLE ledger_entries DROP CONSTRAINT ledger_entries_payment_id_fk;
