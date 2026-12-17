import 'reflect-metadata';
import { expect, test } from '@jest/globals';
import { Money } from '../../shared/money/money.js';
import { WalletService } from './wallet.service.js';

test.each(['0.00', '1.01'])('rejects a commission of %s when the completed payment records 1.00', async (amount) => {
  const payment = { status: 'Completed', agentId: 'agent', commission: '1.00' };
  const tx = { query: async () => ({ rows: [payment] }) };
  const wallets = new WalletService();

  await expect(wallets.creditCommission(tx, {
    paymentId: 'payment', walletId: 'agent-wallet', amount: new Money(amount),
  })).rejects.toMatchObject({ code: 'COMMISSION_MISMATCH' });
});
