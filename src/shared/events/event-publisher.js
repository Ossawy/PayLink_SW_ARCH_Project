import { Dependencies, Injectable, Logger } from '@nestjs/common';
import { assertEventEnvelope, EventBus } from './event-bus.js';
import { afterCommit } from './transaction-events.js';

/**
 * EventPublisher port for the in-process bus. The event is queued on the caller's
 * transaction and sent asynchronously only after PostgreSQL commits. Payment code
 * does not know who listens, and a slow or failing listener never changes payment.
 */
@Injectable()
@Dependencies(EventBus)
export class EventPublisher {
  logger = new Logger('EventPublisher');

  constructor(bus) {
    this.bus = bus;
  }

  async publish(tx, event) {
    assertEventEnvelope(event);
    afterCommit(tx, () => {
      this.bus.publish(event).catch((error) => {
        this.logger.error(`Could not publish ${event.type}`, error?.stack ?? String(error));
      });
    });
  }
}
