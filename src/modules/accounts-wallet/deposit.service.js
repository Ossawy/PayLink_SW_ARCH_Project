import { createHash, randomUUID } from 'node:crypto';
import { Dependencies, Injectable } from '@nestjs/common';
import { TransactionRunner } from '../../shared/database/transaction-runner.js';
import { DomainError, ERROR_KINDS } from '../../shared/errors/domain-error.js';
import { WalletService } from './wallet.service.js';
import * as ledger from './wallet.repository.js';

function depositReference(actorId, key) {
  if (key === undefined) return randomUUID();
  const fingerprint = createHash('sha256').update(`${actorId}:${key}`).digest('hex');
  return `deposit:${fingerprint}`;
}

@Injectable()
@Dependencies(TransactionRunner, WalletService)
export class DepositService {
  constructor(transactions, wallets) {
    this.transactions = transactions;
    this.wallets = wallets;
  }

  deposit(actor, { ownerId, amount, method, status, key }) {
    const reference = depositReference(actor.id, key);
    return this.transactions.run(async (tx) => {
      const wallet = await ledger.findWallet(tx, ownerId);
      if (wallet?.role !== 'Customer') {
        throw new DomainError(ERROR_KINDS.NOT_FOUND, 'WALLET_NOT_FOUND', 'Customer wallet not found.');
      }
      await ledger.lockWallet(tx, wallet.id);
      const input = { walletId: wallet.id, agentId: method === 'AgentCash' ? actor.id : null, reference, amount, method, status };
      const deposit = await ledger.saveDeposit(tx, input);
      if (!deposit) return this.replay(tx, input);
      if (status === 'Confirmed') await this.credit(tx, actor, wallet.id, deposit);
      return deposit;
    });
  }

  async replay(tx, input) {
    const deposit = await ledger.findDeposit(tx, input.reference);
    if (deposit.walletId !== input.walletId || deposit.agentId !== input.agentId
      || deposit.amount !== input.amount || deposit.method !== input.method || deposit.status !== input.status) {
      throw new DomainError(ERROR_KINDS.CONFLICT, 'IDEMPOTENCY_KEY_REUSED', 'This key already identifies a different deposit.');
    }
    return { id: deposit.id, reference: deposit.reference, amount: deposit.amount, status: deposit.status };
  }

  credit(tx, actor, walletId, { id, amount, reference }) {
    return this.wallets.recordMovement(tx, {
      actor, walletId, topUpId: id, reference, amount,
      key: `WalletTopUp:${id}`, type: 'WalletTopUp',
      available: amount, held: '0.00', reason: 'Confirmed wallet deposit',
    });
  }
}
