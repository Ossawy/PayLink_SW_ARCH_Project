import { randomUUID } from 'node:crypto';
import { BadRequestException, Bind, Body, Controller, Dependencies, Get, Param, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { AuthenticationGuard, CurrentUser, Roles, RolesGuard } from '../../shared/auth/guards.js';
import { Role } from '../../shared/auth/tokens.js';
import { AUDIT_PORT } from '../../shared/contracts/ports.js';
import { DATABASE_POOL } from '../../shared/database/database.module.js';
import { TransactionRunner } from '../../shared/database/transaction-runner.js';
import { Money } from '../../shared/money/money.js';
import { ApiErrors } from '../../shared/errors/api-error.dto.js';
import { LimitRuleDto, ReplaceLimitRuleDto } from './responses.js';

function parseLimitRule(level, body) {
  const { dailyLimit, minimumAmount, maximumAmount, reason } = body ?? {};
  const amounts = [dailyLimit, minimumAmount, maximumAmount];
  if (!['Basic', 'Verified'].includes(level) || !amounts.every((amount) => typeof amount === 'string'
    && /^\d{1,16}(?:\.\d{1,2})?$/.test(amount) && new Money(amount).compare(new Money('0')) > 0)
    || new Money(minimumAmount).compare(new Money(maximumAmount)) > 0
    || typeof reason !== 'string' || !reason.trim() || reason.length > 500 || reason.includes('\u0000')) {
    throw new BadRequestException('Use a valid verification level, positive decimal limits and a reason. Minimum cannot exceed maximum.');
  }
  return { amounts, reason: reason.trim() };
}

@ApiTags('Payment limits')
@ApiBearerAuth()
@Controller('admin/limit-rules')
@UseGuards(AuthenticationGuard, RolesGuard)
@Roles(Role.Administrator)
@Dependencies(DATABASE_POOL, TransactionRunner, AUDIT_PORT)
export class LimitAdminController {
  constructor(pool, transactions, audit) {
    this.pool = pool;
    this.transactions = transactions;
    this.audit = audit;
  }

  @Get()
  @ApiOkResponse({ type: [LimitRuleDto], description: 'The limits in use for each verification level' })
  @ApiErrors(401, 403)
  async list() {
    const { rows } = await this.pool.query(`
      SELECT DISTINCT ON (verification_level) * FROM limit_rules
      WHERE effective_from <= now() AND (effective_to IS NULL OR effective_to > now())
      ORDER BY verification_level, effective_from DESC, id
    `);
    return rows;
  }

  @Put(':level')
  @ApiParam({ name: 'level', enum: ['Basic', 'Verified'] })
  @ApiBody({ type: ReplaceLimitRuleDto })
  @ApiOkResponse({ type: LimitRuleDto })
  @ApiErrors(400, 401, 403)
  @Bind(Param('level'), Body(), CurrentUser())
  replace(level, body, actor) {
    const { amounts, reason } = parseLimitRule(level, body);
    return this.transactions.run(async (tx) => {
      await tx.query("SELECT pg_advisory_xact_lock(hashtextextended('paylink-limit:' || $1, 0))", [level]);
      const { rows: [{ cutoff }] } = await tx.query('SELECT clock_timestamp()::text AS cutoff');
      await tx.query(`
        UPDATE limit_rules SET effective_to = $2
        WHERE verification_level = $1 AND effective_from < $2 AND (effective_to IS NULL OR effective_to > $2)
      `, [level, cutoff]);
      const { rows: [saved] } = await tx.query(`
        INSERT INTO limit_rules (verification_level,version,effective_from,daily_limit,minimum_amount,maximum_amount)
        VALUES ($1,$2,$3,$4,$5,$6) RETURNING *
      `, [level, randomUUID(), cutoff, ...amounts]);
      await this.audit.record(tx, { actorId: actor.id, actorType: actor.role, action: 'LimitRuleUpdated',
        entityType: 'LimitRule', entityReference: saved.id, reason });
      return saved;
    });
  }
}
