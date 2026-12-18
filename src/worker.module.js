import { Module } from '@nestjs/common';
import { NotificationsModule } from './modules/notifications/index.js';
import { PaymentProcessingModule } from './modules/payment-processing/index.js';
import { ReconciliationModule } from './modules/reconciliation/index.js';
import { EventsModule } from './shared/events/events.module.js';
import { WorkerConsumers } from './worker-consumers.js';

/** Background worker module: no HTTP controllers and no schema migrations. */
@Module({
  imports: [EventsModule, NotificationsModule, ReconciliationModule, PaymentProcessingModule],
  providers: [WorkerConsumers],
})
export class WorkerModule {}
