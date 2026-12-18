-- Up Migration

-- Guarantee idempotent settlement file imports and one report per biller per Cairo day.
CREATE UNIQUE INDEX settlement_records_biller_date_ref_uidx
  ON settlement_records (biller_id, settlement_date, external_reference);

CREATE UNIQUE INDEX reconciliation_reports_biller_date_uidx
  ON reconciliation_reports (biller_id, report_date);

-- Down Migration

DROP INDEX reconciliation_reports_biller_date_uidx;
DROP INDEX settlement_records_biller_date_ref_uidx;
