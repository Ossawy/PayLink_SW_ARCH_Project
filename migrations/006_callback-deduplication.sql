-- Up Migration

-- Only the first valid callback for a payment may change its result. Later valid
-- callbacks are still saved, with is_canonical = false and processing_result = 'Duplicate'.
CREATE UNIQUE INDEX biller_callbacks_one_canonical_per_payment
  ON biller_callbacks (payment_id)
  WHERE is_canonical;

-- Down Migration

DROP INDEX biller_callbacks_one_canonical_per_payment;
