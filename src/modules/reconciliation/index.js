import { Module } from '@nestjs/common';
import { AuthModule } from '../../shared/auth/auth.module.js';
import { EventsModule } from '../../shared/events/events.module.js';
import { AuditModule } from '../audit/index.js';
import { BillerCatalogModule } from '../biller-catalog/index.js';
import { PaymentProcessingModule } from '../payment-processing/index.js';
import { ReconciliationController } from './adapters/reconciliation.controller.js';
import { ReconciliationRepository } from './adapters/reconciliation.repository.js';
import { SettlementFileStore } from './adapters/settlement-file.store.js';
import { ReconciliationScheduler } from './application/reconciliation-scheduler.js';
import { ReconciliationService } from './application/reconciliation.service.js';
import { RECONCILIATION_SETTINGS, loadReconciliationSettings } from './domain/cairo-schedule.js';

/** Settlement files and the daily reconciliation report. Owner: Ahmed Ali. */
@Module({
  imports: [AuthModule, AuditModule, BillerCatalogModule, EventsModule, PaymentProcessingModule],
  controllers: [ReconciliationController],
  providers: [
    ReconciliationRepository,
    SettlementFileStore,
    ReconciliationService,
    ReconciliationScheduler,
    { provide: RECONCILIATION_SETTINGS, useFactory: () => loadReconciliationSettings(process.env) },
  ],
  exports: [ReconciliationService],
})
export class ReconciliationModule {}

export { ReconciliationService };
