-- Up Migration

CREATE TABLE bill_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL,
  service_id UUID NOT NULL,
  fee_rule_id UUID NOT NULL,
  fee_rule_version VARCHAR(50) NOT NULL,
  promotion_id UUID,
  account_reference VARCHAR(150) NOT NULL,
  account_inputs JSONB NOT NULL,
  biller_inquiry_reference VARCHAR(150),
  customer_name VARCHAR(255),
  bill_amount NUMERIC(18,2) NOT NULL,
  quoted_fee NUMERIC(18,2) NOT NULL,
  total_amount NUMERIC(18,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMPTZ,
  CHECK (bill_amount > 0),
  CHECK (quoted_fee >= 0),
  CHECK (total_amount = bill_amount + quoted_fee),
  CHECK (expires_at > created_at),
  CHECK (bill_amount <> 'NaN'::numeric
    AND quoted_fee <> 'NaN'::numeric
    AND total_amount <> 'NaN'::numeric)
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference VARCHAR(100) NOT NULL UNIQUE,
  customer_id UUID NOT NULL,
  initiated_by_id UUID NOT NULL,
  payer_wallet_id UUID NOT NULL,
  agent_id UUID,
  inquiry_id UUID NOT NULL REFERENCES bill_inquiries(id),
  service_id UUID NOT NULL,
  fee_rule_id UUID NOT NULL,
  fee_rule_version VARCHAR(50) NOT NULL,
  promotion_id UUID,
  commission_policy_version VARCHAR(50),
  bill_amount NUMERIC(18,2) NOT NULL,
  service_fee NUMERIC(18,2) NOT NULL,
  total_amount NUMERIC(18,2) NOT NULL,
  commission_amount NUMERIC(18,2) NOT NULL,
  status VARCHAR(20) NOT NULL,
  biller_reference VARCHAR(150),
  failure_reason_code VARCHAR(100),
  failure_message TEXT,
  idempotency_key VARCHAR(255) NOT NULL,
  request_fingerprint TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMPTZ,
  UNIQUE (initiated_by_id, idempotency_key),
  CHECK (bill_amount > 0),
  CHECK (service_fee >= 0),
  CHECK (total_amount = bill_amount + service_fee),
  CHECK (commission_amount BETWEEN 0 AND service_fee),
  CHECK (agent_id IS NOT NULL OR commission_amount = 0),
  CHECK (commission_amount = 0 OR commission_policy_version IS NOT NULL),
  CHECK (status IN ('Initiated', 'FundsHeld', 'SentToBiller', 'Completed', 'Failed', 'Unknown', 'Rejected', 'Refunded')),
  CHECK ((status = 'Completed') = (completed_at IS NOT NULL)),
  CHECK (bill_amount <> 'NaN'::numeric
    AND service_fee <> 'NaN'::numeric
    AND total_amount <> 'NaN'::numeric
    AND commission_amount <> 'NaN'::numeric)
);

CREATE TABLE payment_state_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL REFERENCES payments(id),
  sequence_number INTEGER NOT NULL,
  previous_state VARCHAR(20),
  new_state VARCHAR(20) NOT NULL,
  reason_code VARCHAR(100),
  reason TEXT NOT NULL,
  customer_message TEXT,
  provider_error_code VARCHAR(100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (payment_id, sequence_number),
  CHECK (sequence_number > 0),
  CHECK (previous_state IN ('Initiated', 'FundsHeld', 'SentToBiller', 'Completed', 'Failed', 'Unknown', 'Rejected', 'Refunded')),
  CHECK (new_state IN ('Initiated', 'FundsHeld', 'SentToBiller', 'Completed', 'Failed', 'Unknown', 'Rejected', 'Refunded')),
  CHECK ((sequence_number = 1 AND previous_state IS NULL AND new_state = 'Initiated') OR
    (sequence_number > 1 AND previous_state IS NOT NULL AND (previous_state, new_state) IN (
      ('Initiated', 'FundsHeld'), ('Initiated', 'Rejected'), ('FundsHeld', 'SentToBiller'),
      ('SentToBiller', 'Completed'), ('SentToBiller', 'Failed'), ('SentToBiller', 'Unknown'),
      ('Unknown', 'Completed'), ('Unknown', 'Failed'), ('Failed', 'Refunded')
    )))
);

CREATE TABLE payment_retries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL REFERENCES payments(id),
  attempt_number SMALLINT NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  executed_at TIMESTAMPTZ,
  outcome_type VARCHAR(20),
  outcome_details JSONB,
  UNIQUE (payment_id, attempt_number),
  CHECK (attempt_number BETWEEN 1 AND 3),
  CHECK (outcome_type IN ('Confirmed', 'Refused', 'Accepted', 'Indeterminate'))
);

CREATE TABLE biller_callbacks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  biller_id UUID NOT NULL,
  payment_id UUID,
  external_event_id VARCHAR(150),
  external_reference VARCHAR(150),
  deduplication_key VARCHAR(255),
  authentication_result VARCHAR(20) NOT NULL,
  is_canonical BOOLEAN NOT NULL,
  outcome_type VARCHAR(20),
  normalized_outcome JSONB,
  provider_error_code VARCHAR(100),
  processing_result VARCHAR(30) NOT NULL,
  received_at TIMESTAMPTZ NOT NULL,
  processed_at TIMESTAMPTZ,
  CHECK (outcome_type IN ('Confirmed', 'Refused', 'Accepted', 'Indeterminate')),
  CHECK (NOT is_canonical OR (payment_id IS NOT NULL AND deduplication_key IS NOT NULL AND outcome_type IS NOT NULL))
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL,
  recipient_id UUID NOT NULL,
  event_type VARCHAR(30) NOT NULL,
  channel VARCHAR(10) NOT NULL,
  destination_ref TEXT NOT NULL,
  template_key VARCHAR(100) NOT NULL,
  rendered_subject TEXT,
  message_content TEXT NOT NULL,
  status VARCHAR(20) NOT NULL,
  retry_count SMALLINT NOT NULL,
  first_attempt_at TIMESTAMPTZ,
  next_retry_at TIMESTAMPTZ,
  last_error_code VARCHAR(100),
  last_error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  delivered_at TIMESTAMPTZ,
  UNIQUE (payment_id, recipient_id, event_type, channel),
  CHECK (channel IN ('SMS', 'Email', 'Push')),
  CHECK (status IN ('Pending', 'Delivered', 'Undelivered')),
  CHECK (event_type IN ('PaymentCompleted', 'PaymentFailed')),
  CHECK (retry_count BETWEEN 0 AND 3),
  CHECK (status <> 'Delivered' OR delivered_at IS NOT NULL),
  CHECK (status <> 'Undelivered' OR retry_count = 3),
  CHECK (status = 'Pending' OR next_retry_at IS NULL)
);

CREATE TABLE settlement_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  biller_id UUID NOT NULL,
  external_reference VARCHAR(150) NOT NULL,
  amount NUMERIC(18,2) NOT NULL,
  outcome VARCHAR(20) NOT NULL,
  settlement_date DATE NOT NULL,
  source_reference TEXT,
  imported_at TIMESTAMPTZ NOT NULL,
  CHECK (amount <> 'NaN'::numeric)
);

CREATE TABLE reconciliation_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  biller_id UUID NOT NULL,
  report_date DATE NOT NULL,
  generated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE reconciliation_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES reconciliation_reports(id),
  payment_id UUID,
  settlement_record_id UUID REFERENCES settlement_records(id),
  result_type VARCHAR(40) NOT NULL,
  description TEXT NOT NULL,
  reviewed_at TIMESTAMPTZ,
  CHECK (CASE result_type
      WHEN 'MissingSettlementRecord' THEN payment_id IS NOT NULL AND settlement_record_id IS NULL
      WHEN 'MissingLocalPayment' THEN payment_id IS NULL AND settlement_record_id IS NOT NULL
      WHEN 'Matched' THEN payment_id IS NOT NULL AND settlement_record_id IS NOT NULL
      WHEN 'AmountMismatch' THEN payment_id IS NOT NULL AND settlement_record_id IS NOT NULL
      WHEN 'StatusMismatch' THEN payment_id IS NOT NULL AND settlement_record_id IS NOT NULL
      WHEN 'AmountAndStatusMismatch' THEN payment_id IS NOT NULL AND settlement_record_id IS NOT NULL
      ELSE FALSE
    END)
);

CREATE TABLE outbox_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID,
  callback_id UUID,
  payment_retry_id UUID UNIQUE,
  notification_id UUID,
  notification_attempt SMALLINT,
  event_key VARCHAR(255) NOT NULL UNIQUE,
  event_type VARCHAR(40) NOT NULL,
  payload JSONB NOT NULL,
  status VARCHAR(20) NOT NULL,
  attempt_count INTEGER NOT NULL,
  available_at TIMESTAMPTZ NOT NULL,
  claim_token UUID,
  claimed_until TIMESTAMPTZ,
  external_attempt_started_at TIMESTAMPTZ,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMPTZ,
  UNIQUE (notification_id, notification_attempt),
  CHECK (status IN ('Pending', 'Claimed', 'Processed', 'NeedsReview')),
  CHECK (attempt_count >= 0),
  CHECK ((status = 'Claimed' AND num_nonnulls(claim_token, claimed_until) = 2) OR
    (status <> 'Claimed' AND num_nonnulls(claim_token, claimed_until) = 0)),
  CHECK (status <> 'Processed' OR processed_at IS NOT NULL),
  CHECK (payment_retry_id IS NULL OR (event_type = 'PaymentStatusQueryRequested' AND payment_id IS NOT NULL)),
  CHECK ((notification_id IS NULL AND notification_attempt IS NULL) OR
    (event_type = 'NotificationDeliveryRequested' AND payment_id IS NOT NULL
      AND notification_id IS NOT NULL AND notification_attempt IS NOT NULL)),
  CHECK (notification_attempt BETWEEN 0 AND 3),
  CHECK (callback_id IS NULL OR (event_type = 'BillerOutcomeReceived' AND payment_id IS NOT NULL))
);

-- Down Migration

DROP TABLE outbox_events;
DROP TABLE reconciliation_results;
DROP TABLE reconciliation_reports;
DROP TABLE settlement_records;
DROP TABLE notifications;
DROP TABLE biller_callbacks;
DROP TABLE payment_retries;
DROP TABLE payment_state_history;
DROP TABLE payments;
DROP TABLE bill_inquiries;
