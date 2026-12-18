import { Dependencies, Injectable } from '@nestjs/common';
import { ACCOUNTS_PORT } from '../../shared/contracts/ports.js';
import { DomainError, ERROR_KINDS } from '../../shared/errors/domain-error.js';
import { Money } from '../../shared/money/money.js';
import { exceedsVelocity, firstRefusal, VELOCITY_MESSAGE } from './domain/rules.js';

function configuredInteger(name, fallback) {
  const number = Number(process.env[name] ?? fallback);
  if (!Number.isSafeInteger(number) || number < 1 || number > 1440) throw new Error(`Invalid ${name}`);
  return number;
}

@Injectable()
@Dependencies(ACCOUNTS_PORT)
export class FraudService {
  constructor(accounts) {
    this.accounts = accounts;
    this.maximumAttempts = configuredInteger('PAYLINK_VELOCITY_MAX_ATTEMPTS', 5);
    this.blockMinutes = configuredInteger('PAYLINK_VELOCITY_BLOCK_MINUTES', 10);
  }

  async evaluate(tx, input) {
    const { rows: [rule] } = await tx.query(`
      SELECT minimum_amount, maximum_amount, daily_limit FROM limit_rules
      WHERE verification_level = $1 AND effective_from <= $2 AND (effective_to IS NULL OR effective_to > $2)
      ORDER BY effective_from DESC, id LIMIT 1
    `, [input.account.verificationLevel, input.now]);
    if (!rule) throw new DomainError(ERROR_KINDS.UNAVAILABLE, 'LIMIT_RULE_UNAVAILABLE', 'No payment limit is configured for this account.');
    const limits = {
      minimum: new Money(rule.minimum_amount), maximum: new Money(rule.maximum_amount), daily: new Money(rule.daily_limit),
    };
    const context = { ...input, limits, maximumAttempts: this.maximumAttempts };
    const refusal = firstRefusal(context);
    if (!input.account.blocked && exceedsVelocity(context)) {
      await this.accounts.blockTemporarily(tx, input.account.id,
        new Date(input.now.getTime() + this.blockMinutes * 60_000), VELOCITY_MESSAGE);
    }
    return refusal ? { approved: false, ...refusal } : { approved: true, reasonCode: null, message: null };
  }
}
