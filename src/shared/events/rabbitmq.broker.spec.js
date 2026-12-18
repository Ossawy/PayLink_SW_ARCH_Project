import { EventEmitter } from 'node:events';
import { describe, expect, it, jest } from '@jest/globals';
import { createEvent, EVENT_TYPE } from '../contracts/events.js';
import { QUEUES, RabbitMqBroker } from './rabbitmq.broker.js';

function createFakeConfirmChannel({ emitReturnOnPublish = false, retryConfirmError = null } = {}) {
  const emitter = new EventEmitter();
  let consumerCallback = null;
  const callOrder = [];

  const channel = Object.assign(emitter, {
    assertExchange: jest.fn(async () => {}),
    assertQueue: jest.fn(async () => {}),
    bindQueue: jest.fn(async () => {}),
    prefetch: jest.fn(async () => {}),
    publish: jest.fn((exchange, routingKey, payload, options) => {
      callOrder.push('publish');
      if (emitReturnOnPublish) {
        emitter.emit('return', {
          fields: { exchange, routingKey, replyCode: 312, replyText: 'NO_ROUTE' },
          properties: { messageId: options.messageId },
          content: payload,
        });
      }
      return true;
    }),
    sendToQueue: jest.fn(() => {
      callOrder.push('sendToQueue');
      return true;
    }),
    waitForConfirms: jest.fn(async () => {
      callOrder.push('waitForConfirms');
      if (retryConfirmError) {
        throw retryConfirmError;
      }
    }),
    consume: jest.fn(async (_queue, onMessage) => {
      consumerCallback = onMessage;
      return { consumerTag: 'ctag-1' };
    }),
    ack: jest.fn(() => {
      callOrder.push('ack');
    }),
    nack: jest.fn(() => {
      callOrder.push('nack');
    }),
    cancel: jest.fn(async () => {}),
    close: jest.fn(async () => {}),
    deliver: async (message) => consumerCallback(message),
    callOrder,
  });

  return channel;
}

function attachFakeConnection(broker, publishChannel, consumeChannel) {
  const connection = Object.assign(new EventEmitter(), {
    createConfirmChannel: jest.fn(async () => consumeChannel),
    createChannel: jest.fn(() => {
      throw new Error('Consumers must use createConfirmChannel, not createChannel');
    }),
    close: jest.fn(async () => {}),
  });
  broker.connection = connection;
  broker.publishChannel = publishChannel;
  return connection;
}

describe('RabbitMqBroker', () => {
  it('publishes with mandatory: true and throws when the broker returns an unroutable event', async () => {
    const broker = new RabbitMqBroker({ url: 'amqp://example.invalid' });
    const publishChannel = createFakeConfirmChannel({ emitReturnOnPublish: true });
    attachFakeConnection(broker, publishChannel, createFakeConfirmChannel());

    const event = {
      eventId: 'evt-unroutable-1',
      type: 'unmapped.event',
      version: 1,
      occurredAt: new Date().toISOString(),
      payload: { foo: 'bar' },
    };

    await expect(broker.publish(event)).rejects.toThrow(/Unroutable event unmapped\.event.*NO_ROUTE/);
    expect(publishChannel.publish).toHaveBeenCalledWith(
      expect.any(String),
      'unmapped.event',
      expect.any(Buffer),
      expect.objectContaining({
        persistent: true,
        mandatory: true,
        messageId: event.eventId,
      }),
    );
    expect(publishChannel.waitForConfirms).toHaveBeenCalledTimes(1);
    expect(publishChannel.listenerCount('return')).toBe(0);
  });

  it('uses a confirm channel for consumers and confirms retry publish before acking the original message', async () => {
    const broker = new RabbitMqBroker({ url: 'amqp://example.invalid', maxConsumerAttempts: 3 });
    const publishChannel = createFakeConfirmChannel();
    const consumeChannel = createFakeConfirmChannel();
    const connection = attachFakeConnection(broker, publishChannel, consumeChannel);

    const event = createEvent(EVENT_TYPE.RECONCILIATION_REQUESTED, {
      billerId: 'biller-1',
      settlementDate: '2026-12-18',
      sourceReference: 'batch.csv',
    });

    await broker.consume(QUEUES.RECONCILIATION, async () => {
      throw new Error('transient failure');
    });

    expect(connection.createConfirmChannel).toHaveBeenCalledTimes(1);
    expect(connection.createChannel).not.toHaveBeenCalled();

    const message = {
      content: Buffer.from(JSON.stringify(event), 'utf8'),
      properties: { messageId: event.eventId, headers: {} },
    };
    await consumeChannel.deliver(message);

    expect(consumeChannel.sendToQueue).toHaveBeenCalledWith(
      QUEUES.RECONCILIATION,
      message.content,
      expect.objectContaining({
        persistent: true,
        mandatory: true,
        headers: expect.objectContaining({ 'x-paylink-attempts': 2 }),
      }),
    );
    expect(consumeChannel.callOrder).toEqual(['sendToQueue', 'waitForConfirms', 'ack']);
    expect(consumeChannel.ack).toHaveBeenCalledWith(message);
    expect(consumeChannel.listenerCount('return')).toBe(0);
  });

  it('leaves the original message unacknowledged when confirming the retry publish fails', async () => {
    const broker = new RabbitMqBroker({ url: 'amqp://example.invalid', maxConsumerAttempts: 3 });
    const publishChannel = createFakeConfirmChannel();
    const consumeChannel = createFakeConfirmChannel({
      retryConfirmError: new Error('broker disconnected before confirm'),
    });
    attachFakeConnection(broker, publishChannel, consumeChannel);

    const event = createEvent(EVENT_TYPE.RECONCILIATION_REQUESTED, {
      billerId: 'biller-1',
      settlementDate: '2026-12-18',
      sourceReference: 'batch.csv',
    });

    await broker.consume(QUEUES.RECONCILIATION, async () => {
      throw new Error('transient failure');
    });

    const message = {
      content: Buffer.from(JSON.stringify(event), 'utf8'),
      properties: { messageId: event.eventId, headers: {} },
    };
    await consumeChannel.deliver(message);

    expect(consumeChannel.sendToQueue).toHaveBeenCalledTimes(1);
    expect(consumeChannel.waitForConfirms).toHaveBeenCalledTimes(1);
    expect(consumeChannel.ack).not.toHaveBeenCalled();
    expect(consumeChannel.nack).not.toHaveBeenCalled();
    expect(consumeChannel.listenerCount('return')).toBe(0);
  });
});
