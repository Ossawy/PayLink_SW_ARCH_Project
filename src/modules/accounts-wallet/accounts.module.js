import { Module } from '@nestjs/common';
import { AuthModule } from '../../shared/auth/auth.module.js';
import { AuditModule } from '../audit/audit.module.js';
import { AccountsController } from './accounts.controller.js';
import { ACCOUNTS_PORT, AccountsService } from './accounts.service.js';

@Module({
  imports: [AuthModule, AuditModule],
  controllers: [AccountsController],
  providers: [AccountsService, { provide: ACCOUNTS_PORT, useExisting: AccountsService }],
  exports: [ACCOUNTS_PORT],
})
export class AccountsModule {}
