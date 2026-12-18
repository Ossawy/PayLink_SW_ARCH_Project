import { Module } from '@nestjs/common';
import { FEES_PORT } from '../../shared/contracts/ports.js';
import { AuthModule } from '../../shared/auth/auth.module.js';
import { AuditModule } from '../audit/index.js';
import { FeeAdminController } from './fee-admin.controller.js';
import { FeeAdminService } from './fee-admin.service.js';
import { FeesService } from './fees.service.js';

/** Fees, promotions and commissions. Provides FEES_PORT. Owner: Hamza. */
@Module({
  imports: [AuthModule, AuditModule],
  controllers: [FeeAdminController],
  providers: [FeesService, FeeAdminService, { provide: FEES_PORT, useExisting: FeesService }],
  exports: [FEES_PORT],
})
export class FeesCommissionsModule {}
