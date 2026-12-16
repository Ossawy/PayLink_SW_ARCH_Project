import { Module } from '@nestjs/common';
import { AuthModule } from '../../shared/auth/auth.module.js';
import { ACCOUNTS_PORT, WALLET_PORT } from '../../shared/contracts/ports.js';
import { AuditModule } from '../audit/index.js';
import { AccountsController } from './accounts.controller.js';
import { AccountsService } from './accounts.service.js';
import { DepositController } from './deposit.controller.js';
import { DepositService } from './deposit.service.js';
import { WalletController } from './wallet.controller.js';
import { WalletService } from './wallet.service.js';

@Module({
  imports: [AuthModule, AuditModule],
  controllers: [AccountsController, WalletController, DepositController],
  providers: [
    AccountsService, WalletService, DepositService,
    { provide: ACCOUNTS_PORT, useExisting: AccountsService },
    { provide: WALLET_PORT, useExisting: WalletService },
  ],
  exports: [ACCOUNTS_PORT, WALLET_PORT],
})
export class AccountsModule {}
