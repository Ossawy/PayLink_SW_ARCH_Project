import { Dependencies, Injectable } from '@nestjs/common';
import { DATABASE_POOL } from '../../shared/database/database.module.js';
import { DomainError, ERROR_KINDS } from '../../shared/errors/domain-error.js';
import { calculateCommission, calculateFee } from './domain/fee.js';

@Injectable()
@Dependencies(DATABASE_POOL)
export class FeesService {
  constructor(pool) {
    this.pool = pool;
  }

  async quote({ categoryId, billerId, amount, at }) {
    const { rows: [rule] } = await this.pool.query(`
      SELECT fees.id, fees.version, fees.strategy_type, fees.configured_values,
        (SELECT id FROM promotions WHERE biller_id = $2 AND active AND start_at <= $3 AND end_at > $3
         ORDER BY start_at DESC, id LIMIT 1) AS promotion_id
      FROM fee_rules fees
      WHERE category_id = $1 AND effective_from <= $3 AND (effective_to IS NULL OR effective_to > $3)
      ORDER BY effective_from DESC, id LIMIT 1
    `, [categoryId, billerId, at]);
    if (!rule) throw new DomainError(ERROR_KINDS.NOT_FOUND, 'FEE_RULE_NOT_FOUND', 'No effective fee rule was found.');
    return {
      serviceFee: calculateFee(rule.promotion_id ? 'Zero' : rule.strategy_type, rule.configured_values, amount),
      feeRuleId: rule.id, feeRuleVersion: rule.version, promotionId: rule.promotion_id,
    };
  }

  async commissionFor(fee) {
    return { amount: calculateCommission(fee, process.env.PAYLINK_COMMISSION_RATE ?? '0.40'), policyVersion: 'commission-v1' };
  }

  async recordFinancials(tx, { paymentId, grossFeeIncome, commissionExpense, commissionLedgerEntryId }) {
    const fields = [paymentId, grossFeeIncome.toString(), commissionExpense.toString(), commissionLedgerEntryId];
    const { rowCount } = await tx.query(`
      INSERT INTO payment_financial_records
        (payment_id, gross_fee_income, commission_expense, commission_ledger_entry_id, recorded_at)
      VALUES ($1, $2, $3, $4, now()) ON CONFLICT (payment_id) DO NOTHING
    `, fields);
    if (rowCount) return;
    const { rows } = await tx.query(`
      SELECT 1 FROM payment_financial_records WHERE payment_id = $1 AND gross_fee_income = $2
        AND commission_expense = $3 AND commission_ledger_entry_id IS NOT DISTINCT FROM $4
    `, fields);
    if (!rows.length) throw new DomainError(ERROR_KINDS.CONFLICT, 'FINANCIAL_RECORD_CONFLICT', 'Payment already has different financial details.');
  }
}
