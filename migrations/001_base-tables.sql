-- Up Migration

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL,
  verification_level VARCHAR(10) NOT NULL,
  phone_number VARCHAR(30),
  email VARCHAR(255),
  manual_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  blocked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (role IN ('Customer', 'Agent', 'Administrator', 'Support')),
  CHECK (verification_level IN ('Basic', 'Verified'))
);

CREATE TABLE wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL UNIQUE REFERENCES users(id),
  currency CHAR(3) NOT NULL DEFAULT 'EGP',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (currency = 'EGP')
);

CREATE TABLE wallet_topups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID NOT NULL REFERENCES wallets(id),
  confirming_agent_id UUID REFERENCES users(id),
  reference VARCHAR(100) NOT NULL UNIQUE,
  amount NUMERIC(18,2) NOT NULL,
  method VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  confirmed_at TIMESTAMPTZ,
  CHECK (amount > 0),
  CHECK (status IN ('Pending', 'Confirmed', 'Rejected')),
  CHECK ((method = 'AgentCash' AND confirming_agent_id IS NOT NULL) OR
    (method = 'SimulatedCard' AND confirming_agent_id IS NULL)),
  CHECK (amount <> 'NaN'::numeric)
);

CREATE TABLE ledger_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID NOT NULL REFERENCES wallets(id),
  payment_id UUID,
  wallet_topup_id UUID REFERENCES wallet_topups(id),
  operation_key VARCHAR(255) NOT NULL UNIQUE,
  movement_type VARCHAR(30) NOT NULL,
  amount NUMERIC(18,2) NOT NULL,
  available_delta NUMERIC(18,2) NOT NULL,
  held_delta NUMERIC(18,2) NOT NULL,
  transaction_reference VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (amount > 0),
  CHECK (num_nonnulls(payment_id, wallet_topup_id) = 1),
  CHECK (CASE movement_type
      WHEN 'WalletTopUp' THEN wallet_topup_id IS NOT NULL AND available_delta = amount AND held_delta = 0
      WHEN 'FundHold' THEN payment_id IS NOT NULL AND available_delta = -amount AND held_delta = amount
      WHEN 'HoldCapture' THEN payment_id IS NOT NULL AND available_delta = 0 AND held_delta = -amount
      WHEN 'HoldRelease' THEN payment_id IS NOT NULL AND available_delta = amount AND held_delta = -amount
      WHEN 'CommissionCredit' THEN payment_id IS NOT NULL AND available_delta = amount AND held_delta = 0
      ELSE FALSE
    END),
  CHECK (amount <> 'NaN'::numeric
    AND available_delta <> 'NaN'::numeric
    AND held_delta <> 'NaN'::numeric)
);

CREATE TABLE fund_holds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL UNIQUE,
  wallet_id UUID NOT NULL REFERENCES wallets(id),
  amount NUMERIC(18,2) NOT NULL,
  status VARCHAR(15) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMPTZ,
  CHECK (amount > 0),
  CHECK (status IN ('Active', 'Captured', 'Released')),
  CHECK ((status = 'Active') = (resolved_at IS NULL)),
  CHECK (amount <> 'NaN'::numeric)
);

CREATE TABLE service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  active BOOLEAN NOT NULL
);

CREATE TABLE billers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  adapter_code VARCHAR(100) NOT NULL,
  active BOOLEAN NOT NULL
);

CREATE TABLE biller_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  biller_id UUID NOT NULL REFERENCES billers(id),
  category_id UUID NOT NULL REFERENCES service_categories(id),
  name VARCHAR(150) NOT NULL,
  required_input_fields JSONB NOT NULL,
  min_amount NUMERIC(18,2),
  max_amount NUMERIC(18,2),
  active BOOLEAN NOT NULL,
  UNIQUE (biller_id, name),
  CHECK (min_amount >= 0),
  CHECK (max_amount >= 0),
  CHECK (min_amount <= max_amount),
  CHECK (min_amount <> 'NaN'::numeric
    AND max_amount <> 'NaN'::numeric)
);

CREATE TABLE fee_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL,
  version VARCHAR(50) NOT NULL,
  strategy_type VARCHAR(20) NOT NULL,
  configured_values JSONB NOT NULL,
  effective_from TIMESTAMPTZ NOT NULL,
  effective_to TIMESTAMPTZ,
  UNIQUE (category_id, version),
  UNIQUE (id, version),
  CHECK (strategy_type IN ('Fixed', 'Percentage', 'Tiered', 'Zero')),
  CHECK (effective_to > effective_from)
);

CREATE TABLE promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  biller_id UUID NOT NULL,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  active BOOLEAN NOT NULL,
  CHECK (start_at < end_at)
);

CREATE TABLE payment_financial_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL UNIQUE,
  gross_fee_income NUMERIC(18,2) NOT NULL,
  commission_expense NUMERIC(18,2) NOT NULL,
  commission_ledger_entry_id UUID UNIQUE,
  recorded_at TIMESTAMPTZ NOT NULL,
  CHECK (gross_fee_income >= 0),
  CHECK (commission_expense BETWEEN 0 AND gross_fee_income),
  CHECK ((commission_expense > 0) = (commission_ledger_entry_id IS NOT NULL)),
  CHECK (gross_fee_income <> 'NaN'::numeric
    AND commission_expense <> 'NaN'::numeric)
);

CREATE TABLE limit_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version VARCHAR(50) NOT NULL,
  verification_level VARCHAR(10) NOT NULL,
  daily_limit NUMERIC(18,2) NOT NULL,
  minimum_amount NUMERIC(18,2) NOT NULL,
  maximum_amount NUMERIC(18,2) NOT NULL,
  effective_from TIMESTAMPTZ NOT NULL,
  effective_to TIMESTAMPTZ,
  UNIQUE (verification_level, version),
  CHECK (verification_level IN ('Basic', 'Verified')),
  CHECK (minimum_amount > 0),
  CHECK (maximum_amount >= minimum_amount),
  CHECK (daily_limit > 0),
  CHECK (effective_to > effective_from),
  CHECK (daily_limit <> 'NaN'::numeric
    AND minimum_amount <> 'NaN'::numeric
    AND maximum_amount <> 'NaN'::numeric)
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID,
  actor_type VARCHAR(20) NOT NULL,
  system_actor VARCHAR(100),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_reference VARCHAR(255) NOT NULL,
  ledger_entry_id UUID,
  financial_record_id UUID,
  reason TEXT NOT NULL,
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK ((actor_type = 'System' AND system_actor IS NOT NULL AND actor_id IS NULL) OR
    (actor_type <> 'System' AND actor_id IS NOT NULL AND system_actor IS NULL))
);

-- Down Migration

DROP TABLE audit_logs;
DROP TABLE limit_rules;
DROP TABLE payment_financial_records;
DROP TABLE promotions;
DROP TABLE fee_rules;
DROP TABLE biller_services;
DROP TABLE billers;
DROP TABLE service_categories;
DROP TABLE fund_holds;
DROP TABLE ledger_entries;
DROP TABLE wallet_topups;
DROP TABLE wallets;
DROP TABLE users;
