import { expect, test } from '@jest/globals';
import { createEvent, EVENT_TYPE } from '../../../shared/contracts/events.js';
import { EventBus } from '../../../shared/events/event-bus.js';
import { NotificationSubscriber } from './notification.subscriber.js';

test('the subscriber listens to completed and failed events until destroyed', async () => {
  const bus = new EventBus();
  bus.logger = { error() {} };
  const received = [];
  const subscriber = new NotificationSubscriber(bus, {
    async handlePaymentEvent(event) { received.push(event.type); },
  });
  subscriber.onModuleInit();

  const payload = {
    paymentId: 'payment-1', reference: 'PL-1', customerId: 'customer-1', billerName: 'ElectroCo',
    billAmount: '350.00', serviceFee: '2.50', totalAmount: '352.50',
  };
  await bus.publish(createEvent(EVENT_TYPE.PAYMENT_COMPLETED, payload));
  await bus.publish(createEvent(EVENT_TYPE.PAYMENT_FAILED, { ...payload, reasonCode: 'REFUSED', customerMessage: 'Refused.' }));

  expect(received).toEqual(['payment.completed', 'payment.failed']);

  subscriber.onModuleDestroy();
  await bus.publish(createEvent(EVENT_TYPE.PAYMENT_COMPLETED, payload));

  expect(received).toEqual(['payment.completed', 'payment.failed']);
});
