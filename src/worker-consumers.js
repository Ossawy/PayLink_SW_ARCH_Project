import { Dependencies, Logger } from '@nestjs/common';
import { OUTCOME_SOURCE } from './shared/contracts/data-shapes.js';
import { PAYMENT_OUTCOME_PORT } from './shared/contracts/ports.js';
import { QUEUES, RabbitMqBroker } from './shared/events/rabbitmq.broker.js';
import { NotificationService } from './modules/notifications/application/notification.service.js';
import { ReconciliationService } from './modules/reconciliation/application/reconciliation.service.js';

/**
 * Registers RabbitMQ consumers for the separate worker process.
 * Reuses existing NotificationService, ReconciliationService, and PaymentOutcomePort
 * without duplicating business logic.
 */
@Dependencies(RabbitMqBroker, NotificationService, ReconciliationService, PAYMENT_OUTCOME_PORT)
export class WorkerConsumers {
  logger = new Logger('WorkerConsumers');
  stoppers = [];

  constructor(broker, notifications, reconciliation, paymentOutcomes) {
    this.broker = broker;
    this.notifications = notifications;
    this.reconciliation = reconciliation;
    this.paymentOutcomes = paymentOutcomes;
  }

  async onApplicationBootstrap() {
    this.stoppers = [
      await this.broker.consume(QUEUES.NOTIFICATIONS, (event) => this.notifications.handlePaymentEvent(event)),
      await this.broker.consume(QUEUES.RECONCILIATION, (event) => this.reconciliation.runForBiller({
        billerId: event.payload.billerId,
        settlementDate: event.payload.settlementDate,
        sourceReference: event.payload.sourceReference,
        isFinalSettlement: true,
        publishOutcomesAsEvents: true,
      })),
      await this.broker.consume(QUEUES.PAYMENT_OUTCOMES, (event) => this.paymentOutcomes.applyOutcome({
        paymentReference: event.payload.paymentReference,
        outcome: {
          ...event.payload.outcome,
          occurredAt: new Date(event.payload.outcome.occurredAt),
        },
        source: OUTCOME_SOURCE.SETTLEMENT,
        evidenceId: event.payload.evidenceId,
      })),
    ];
    this.logger.log('Worker RabbitMQ consumers started');
  }

  async beforeApplicationShutdown() {
    for (const stop of this.stoppers) {
      await stop();
    }
    this.stoppers = [];
    await this.broker?.close?.();
  }
}
