import { Dependencies, Injectable, Logger } from '@nestjs/common';
import { assertEventEnvelope, EventBus } from './event-bus.js';
import { OUTBOX_SETTINGS, loadOutboxSettings } from './outbox-relay.js';
import { OutboxRepository } from './outbox.repository.js';
import { afterCommit } from './transaction-events.js';

/**
 * EventPublisher port. Preserves publish(tx, event) across both monolith and broker modes:
 * - In rabbitmq mode: writes to outbox_events on tx so commit/rollback is atomic with business data.
 * - In in-process mode: dispatches to EventBus after tx commits.
 */
@Injectable()
@Dependencies(EventBus, OutboxRepository, OUTBOX_SETTINGS)
export class EventPublisher {
  logger = new Logger('EventPublisher');

  constructor(bus, outbox = null, settings = loadOutboxSettings()) {
    this.bus = bus;
    this.outbox = outbox;
    this.transport = settings?.transport ?? 'in-process';
  }

  async publish(tx, event) {
    assertEventEnvelope(event);
    if (this.transport === 'rabbitmq') {
      if (!this.outbox) throw new Error('OutboxRepository is required for rabbitmq transport');
      await this.outbox.insert(tx, { event });
      return;
    }

    afterCommit(tx, () => {
      this.bus.publish(event).catch((error) => {
        this.logger.error(`Could not publish ${event.type}`, error?.stack ?? String(error));
      });
    });
  }
}
