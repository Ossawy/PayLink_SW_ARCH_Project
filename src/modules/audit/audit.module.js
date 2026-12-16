import { Module } from '@nestjs/common';
import { AuthModule } from '../../shared/auth/auth.module.js';
import { AuditController } from './audit.controller.js';
import { AUDIT_PORT } from '../../shared/contracts/ports.js';
import { AuditService } from './audit.service.js';

@Module({
  imports: [AuthModule],
  controllers: [AuditController],
  providers: [AuditService, { provide: AUDIT_PORT, useExisting: AuditService }],
  exports: [AUDIT_PORT],
})
export class AuditModule {}
