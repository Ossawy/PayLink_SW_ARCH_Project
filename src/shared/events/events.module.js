import { Module } from '@nestjs/common';
import { EVENT_PUBLISHER } from '../contracts/ports.js';
import { EventBus } from './event-bus.js';
import { EventPublisher } from './event-publisher.js';
import { OUTBOX_SETTINGS, OutboxRelay, loadOutboxSettings } from './outbox-relay.js';
import { OutboxRepository } from './outbox.repository.js';
import { RabbitMqBroker } from './rabbitmq.broker.js';

/** Application events: supports both in-process Observer bus and transactional Outbox + RabbitMQ. */
@Module({
  providers: [
    EventBus,
    OutboxRepository,
    { provide: OUTBOX_SETTINGS, useFactory: () => loadOutboxSettings(process.env) },
    { provide: RabbitMqBroker, useFactory: () => new RabbitMqBroker({ url: process.env.RABBITMQ_URL }) },
    EventPublisher,
    OutboxRelay,
    { provide: EVENT_PUBLISHER, useExisting: EventPublisher },
  ],
  exports: [EventBus, EventPublisher, EVENT_PUBLISHER, OutboxRepository, RabbitMqBroker, OutboxRelay],
})
export class EventsModule {}
