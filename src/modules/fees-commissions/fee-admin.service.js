import { randomUUID } from 'node:crypto';
import { Dependencies, Injectable } from '@nestjs/common';
import { AUDIT_PORT } from '../../shared/contracts/ports.js';
import { DATABASE_POOL } from '../../shared/database/database.module.js';
import { TransactionRunner } from '../../shared/database/transaction-runner.js';
import { DomainError, ERROR_KINDS } from '../../shared/errors/domain-error.js';

@Injectable()
@Dependencies(DATABASE_POOL, TransactionRunner, AUDIT_PORT)
export class FeeAdminService {
  constructor(pool, transactions, audit) {
    this.pool = pool;
    this.transactions = transactions;
    this.audit = audit;
  }

  async list() {
    const { rows } = await this.pool.query(`
      SELECT DISTINCT ON (category_id) * FROM fee_rules
      WHERE effective_from <= now() AND (effective_to IS NULL OR effective_to > now())
      ORDER BY category_id, effective_from DESC, id
    `);
    return rows;
  }

  replace(categoryId, rule, actor) {
    return this.transactions.run(async (tx) => {
      const category = await tx.query('SELECT id FROM service_categories WHERE id = $1 FOR UPDATE', [categoryId]);
      if (!category.rowCount) throw new DomainError(ERROR_KINDS.NOT_FOUND, 'CATEGORY_NOT_FOUND', 'Service category not found.');
      const { rows: [{ cutoff }] } = await tx.query('SELECT clock_timestamp()::text AS cutoff');
      await tx.query(`
        UPDATE fee_rules SET effective_to = $2
        WHERE category_id = $1 AND effective_from < $2 AND (effective_to IS NULL OR effective_to > $2)
      `, [categoryId, cutoff]);
      const { rows: [saved] } = await tx.query(`
        INSERT INTO fee_rules (category_id,version,strategy_type,configured_values,effective_from)
        VALUES ($1,$2,$3,$4,$5) RETURNING *
      `, [categoryId, randomUUID(), rule.strategy, rule.values, cutoff]);
      await this.audit.record(tx, { actorId: actor.id, actorType: actor.role, action: 'FeeRuleUpdated',
        entityType: 'FeeRule', entityReference: saved.id, reason: rule.reason });
      return saved;
    });
  }

  createPromotion(period, actor) {
    return this.transactions.run(async (tx) => {
      const biller = await tx.query('SELECT id FROM billers WHERE id = $1 FOR UPDATE', [period.billerId]);
      if (!biller.rowCount) throw new DomainError(ERROR_KINDS.NOT_FOUND, 'BILLER_NOT_FOUND', 'Biller not found.');
      const values = [period.billerId, period.startAt, period.endAt];
      const overlap = await tx.query(`
        SELECT id FROM promotions WHERE biller_id = $1 AND active AND start_at < $3 AND end_at > $2
      `, values);
      if (overlap.rowCount) throw new DomainError(ERROR_KINDS.CONFLICT, 'PROMOTION_OVERLAP', 'An enabled promotion already overlaps this period.');
      const { rows: [saved] } = await tx.query(`
        INSERT INTO promotions (biller_id,start_at,end_at,active) VALUES ($1,$2,$3,true) RETURNING *
      `, values);
      await this.audit.record(tx, { actorId: actor.id, actorType: actor.role, action: 'PromotionCreated',
        entityType: 'Promotion', entityReference: saved.id, reason: period.reason });
      return saved;
    });
  }
}
