import { Dependencies } from '@nestjs/common';
import { EVENT_TYPE } from '../../../shared/contracts/events.js';
import { EventBus } from '../../../shared/events/event-bus.js';
import { NotificationService } from './notification.service.js';

/** Observer subscriber: connects committed payment outcome events to notifications. */
@Dependencies(EventBus, NotificationService)
export class NotificationSubscriber {
  constructor(bus, notifications) {
    this.bus = bus;
    this.notifications = notifications;
    this.unsubscribe = [];
  }

  onModuleInit() {
    const handler = (event) => this.notifications.handlePaymentEvent(event);
    this.unsubscribe = [
      this.bus.subscribe(EVENT_TYPE.PAYMENT_COMPLETED, handler),
      this.bus.subscribe(EVENT_TYPE.PAYMENT_FAILED, handler),
    ];
  }

  onModuleDestroy() {
    for (const stop of this.unsubscribe) stop();
    this.unsubscribe = [];
  }
}
