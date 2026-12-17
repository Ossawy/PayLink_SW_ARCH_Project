import { Dependencies, Injectable } from '@nestjs/common';
import { AUDIT_PORT } from '../../shared/contracts/ports.js';
import { DATABASE_POOL } from '../../shared/database/database.module.js';
import { DomainError, ERROR_KINDS } from '../../shared/errors/domain-error.js';
import { Money } from '../../shared/money/money.js';
import * as ledger from './wallet.repository.js';

const ZERO = new Money('0');

function walletError(code, message) {
  return new DomainError(ERROR_KINDS.RULE_VIOLATION, code, message);
}

function paymentAmount({ amount, walletId }, payment) {
  if (!payment || payment.walletId !== walletId || !(amount instanceof Money)
    || amount.compare(ZERO) <= 0 || amount.compare(new Money(payment.amount)) !== 0) {
    throw walletError('WALLET_MOVEMENT_MISMATCH', 'Wallet and amount must match the payment.');
  }
  return payment.amount;
}

@Injectable()
@Dependencies(DATABASE_POOL, AUDIT_PORT)
export class WalletService {
  constructor(pool, audit) {
    this.pool = pool;
    this.audit = audit;
  }

  async overview(ownerId) {
    const wallet = await this.findOwnedWallet(ownerId);
    return { walletId: wallet.id, currency: wallet.currency, ...await ledger.walletBalances(this.pool, wallet.id) };
  }

  async history(ownerId) {
    const wallet = await this.findOwnedWallet(ownerId);
    return ledger.walletHistory(this.pool, wallet.id);
  }

  async findOwnedWallet(ownerId) {
    const wallet = await ledger.findWallet(this.pool, ownerId);
    if (!wallet) throw new DomainError(ERROR_KINDS.NOT_FOUND, 'WALLET_NOT_FOUND', 'Wallet not found.');
    return wallet;
  }

  async hold(tx, movement) {
    const payment = await ledger.lockPayment(tx, movement.paymentId);
    const amount = paymentAmount(movement, payment);
    const fields = { ...movement, amount, key: `FundHold:${movement.paymentId}`, type: 'FundHold' };
    const previous = await ledger.findMovement(tx, fields.key);
    if (previous) return { ledgerEntryId: previous.ledgerEntryId };
    if (payment.status !== 'Initiated') throw walletError('HOLD_NOT_ALLOWED', 'Only an initiated payment can reserve funds.');

    // All writers take the same wallet lock before checking funds or adding entries.
    await ledger.lockWallet(tx, movement.walletId);
    const { available } = await ledger.walletBalances(tx, movement.walletId);
    if (new Money(available).compare(movement.amount) < 0) {
      throw walletError('INSUFFICIENT_FUNDS', 'There is not enough available money in the wallet.');
    }
    await ledger.insertHold(tx, fields);
    return this.recordMovement(tx, { ...fields, reference: payment.reference, available: `-${amount}`, held: amount });
  }

  capture(tx, movement) {
    return this.resolve(tx, movement, { status: 'Completed', holdStatus: 'Captured', type: 'HoldCapture' });
  }

  release(tx, movement) {
    return this.resolve(tx, movement, { status: 'Failed', holdStatus: 'Released', type: 'HoldRelease' });
  }

  async resolve(tx, movement, { status, holdStatus, type }) {
    const payment = await ledger.lockPayment(tx, movement.paymentId);
    const amount = paymentAmount(movement, payment);
    const key = `${type}:${movement.paymentId}`;
    const previous = await ledger.findMovement(tx, key);
    if (previous) return { ledgerEntryId: previous.ledgerEntryId };
    if (payment.status !== status) throw walletError('HOLD_NOT_ACTIVE', 'The payment is not ready for this wallet action.');

    await ledger.lockWallet(tx, movement.walletId);
    if (!await ledger.resolveHold(tx, { ...movement, amount }, holdStatus)) {
      throw walletError('HOLD_NOT_ACTIVE', 'There is no matching active hold.');
    }
    return this.recordMovement(tx, {
      ...movement, key, type, amount, reference: payment.reference,
      available: holdStatus === 'Released' ? amount : '0.00', held: `-${amount}`,
    });
  }

  async creditCommission(tx, movement) {
    const payment = await ledger.lockPayment(tx, movement.paymentId);
    if (payment?.status !== 'Completed' || !payment.agentId || !(movement.amount instanceof Money)
      || movement.amount.compare(ZERO) <= 0 || movement.amount.compare(new Money(payment.commission)) !== 0) {
      throw walletError('COMMISSION_MISMATCH', 'Commission must match a completed agent payment.');
    }
    const wallet = await ledger.lockWallet(tx, movement.walletId);
    if (wallet?.ownerId !== payment.agentId) {
      throw walletError('COMMISSION_MISMATCH', 'Commission must go to the payment agent’s wallet.');
    }
    const key = `CommissionCredit:${movement.paymentId}`;
    const previous = await ledger.findMovement(tx, key);
    if (previous) return { ledgerEntryId: previous.ledgerEntryId };
    return this.recordMovement(tx, {
      ...movement, key, type: 'CommissionCredit', amount: payment.commission,
      available: payment.commission, held: '0.00', reference: payment.reference,
    });
  }

  async recordMovement(tx, movement) {
    const entry = await ledger.appendMovement(tx, movement);
    await this.audit.record(tx, {
      actorId: movement.actor?.id ?? 'Wallet',
      actorType: movement.actor?.role ?? 'System',
      action: movement.type,
      entityType: 'LedgerEntry',
      entityReference: entry.ledgerEntryId,
      reason: movement.reason,
      details: { walletId: movement.walletId, reference: movement.reference },
    });
    return entry;
  }
}
