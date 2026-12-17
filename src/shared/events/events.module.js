import { Module } from '@nestjs/common';
import { EVENT_PUBLISHER } from '../contracts/ports.js';
import { EventBus } from './event-bus.js';
import { EventPublisher } from './event-publisher.js';

/** In-process application events shared by publishers and subscribers. */
@Module({
  providers: [
    EventBus,
    EventPublisher,
    { provide: EVENT_PUBLISHER, useExisting: EventPublisher },
  ],
  exports: [EventBus, EventPublisher, EVENT_PUBLISHER],
})
export class EventsModule {}
