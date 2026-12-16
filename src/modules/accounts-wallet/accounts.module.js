import { Module } from '@nestjs/common';
import { AuthModule } from '../../shared/auth/auth.module.js';
import { ACCOUNTS_PORT } from '../../shared/contracts/ports.js';
import { AuditModule } from '../audit/index.js';
import { AccountsController } from './accounts.controller.js';
import { AccountsService } from './accounts.service.js';

@Module({
  imports: [AuthModule, AuditModule],
  controllers: [AccountsController],
  providers: [AccountsService, { provide: ACCOUNTS_PORT, useExisting: AccountsService }],
  exports: [ACCOUNTS_PORT],
})
export class AccountsModule {}
