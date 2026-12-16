import {
  BadRequestException, ConflictException, Dependencies, Injectable, NotFoundException, UnauthorizedException,
} from '@nestjs/common';
import { hashPassword, verifyPassword } from '../../shared/auth/password.js';
import { AuthTokens, Role } from '../../shared/auth/tokens.js';
import { AUDIT_PORT } from '../../shared/contracts/ports.js';
import { DATABASE_POOL } from '../../shared/database/database.module.js';
import { TransactionRunner } from '../../shared/database/transaction-runner.js';
import { parseReason } from './account-input.js';
import * as accounts from './accounts.repository.js';
import { isPaymentBlocked } from './domain/account-block.js';

export { ACCOUNTS_PORT } from '../../shared/contracts/ports.js';

function withBlockStatus(account) {
  return { ...account, blocked: isPaymentBlocked(account) };
}

@Injectable()
@Dependencies(DATABASE_POOL, TransactionRunner, AUDIT_PORT, AuthTokens)
export class AccountsService {
  constructor(pool, transactions, audit, tokens) {
    this.pool = pool;
    this.transactions = transactions;
    this.audit = audit;
    this.tokens = tokens;
  }

  async register({ identifier, password, email, phoneNumber }) {
    const passwordHash = await hashPassword(password);
    return this.transactions.run(async (tx) => {
      const customer = await accounts.insertCustomer(tx, { identifier, passwordHash, email, phoneNumber });
      if (!customer) {
        throw new ConflictException('Identifier already registered');
      }
      await accounts.createEmptyWallet(tx, customer.id);
      await this.recordChange(tx, { actor: customer, action: 'AccountRegistered', id: customer.id,
        reason: 'Customer registration' });
      return withBlockStatus(customer);
    });
  }

  async login({ identifier, password }) {
    const account = await accounts.findLogin(this.pool, identifier);
    if (!(await verifyPassword(password, account?.passwordHash)) || !account) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return { accessToken: await this.tokens.issue(account), tokenType: 'Bearer' };
  }

  async profile(id) {
    const account = await accounts.findProfile(this.pool, id);
    if (!account) {
      throw new UnauthorizedException('Invalid bearer token');
    }
    return withBlockStatus(account);
  }

  async getAccount(tx, id, { lock = false } = {}) {
    const account = await accounts.findAccount(tx, id, lock);
    return account ? withBlockStatus(account) : null;
  }

  getContact(id) {
    return accounts.findContact(this.pool, id);
  }

  async customerForUpdate(tx, id) {
    const account = await this.getAccount(tx, id, { lock: true });
    if (!account || account.role !== Role.Customer) {
      throw new NotFoundException('Customer account not found');
    }
    return account;
  }

  verifyCustomer(id, actor, reason) {
    return this.transactions.run(async (tx) => {
      const customer = await this.customerForUpdate(tx, id);
      if (customer.verificationLevel !== 'Verified') {
        await accounts.verifyCustomer(tx, id);
        await this.recordChange(tx, { actor, action: 'AccountVerified', id, reason });
      }
      return { ...customer, verificationLevel: 'Verified' };
    });
  }

  setManualBlock(id, blocked, actor, reason) {
    return this.transactions.run(async (tx) => {
      const customer = await this.customerForUpdate(tx, id);
      if (customer.manualBlocked !== blocked) {
        await accounts.setManualBlock(tx, id, blocked);
        const action = blocked ? 'AccountBlocked' : 'AccountUnblocked';
        await this.recordChange(tx, { actor, action, id, reason });
      }
      return withBlockStatus({ ...customer, manualBlocked: blocked });
    });
  }

  async blockTemporarily(tx, id, until, reason) {
    const deadline = typeof until === 'string' || until instanceof Date ? new Date(until) : null;
    const validReason = parseReason({ reason });
    const account = await this.getAccount(tx, id, { lock: true });
    if (!account) {
      throw new NotFoundException('Account not found');
    }
    if (!deadline || !(deadline > new Date())) {
      throw new BadRequestException('Temporary block must expire in the future');
    }
    if (account.blockedUntil >= deadline) {
      return account;
    }

    await accounts.setTemporaryBlock(tx, id, deadline);
    await this.recordChange(tx, { actor: { id: 'FraudChecks', role: 'System' }, action: 'AccountTemporarilyBlocked',
      id, reason: validReason, details: { blockedUntil: deadline.toISOString() } });
    return withBlockStatus({ ...account, blockedUntil: deadline });
  }

  recordChange(tx, { actor, action, id, reason, details }) {
    return this.audit.record(tx, {
      actorId: actor.id,
      actorType: actor.role,
      action,
      entityType: 'Account',
      entityReference: id,
      reason,
      details,
    });
  }
}
