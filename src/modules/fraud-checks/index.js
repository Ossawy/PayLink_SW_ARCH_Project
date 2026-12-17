import { Module } from '@nestjs/common';
import { AuthModule } from '../../shared/auth/auth.module.js';
import { FRAUD_PORT } from '../../shared/contracts/ports.js';
import { AccountsWalletModule } from '../accounts-wallet/index.js';
import { AuditModule } from '../audit/index.js';
import { FraudService } from './fraud.service.js';
import { LimitAdminController } from './limit-admin.controller.js';

/** Payment limits and velocity. Provides FRAUD_PORT. Owner: Hamza. */
@Module({
  imports: [AuthModule, AccountsWalletModule, AuditModule],
  controllers: [LimitAdminController],
  providers: [FraudService, { provide: FRAUD_PORT, useExisting: FraudService }],
  exports: [FRAUD_PORT],
})
export class FraudChecksModule {}
