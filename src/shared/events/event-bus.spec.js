import { expect, test } from '@jest/globals';
import { createEvent, EVENT_TYPE } from '../contracts/events.js';
import { EventBus } from './event-bus.js';
import { EventPublisher } from './event-publisher.js';
import { TransactionRunner } from '../database/transaction-runner.js';

const completed = () => createEvent(EVENT_TYPE.PAYMENT_COMPLETED, { reference: 'PL-1' });
const settle = () => new Promise((resolve) => { setImmediate(resolve); });

function quietBus() {
  const bus = new EventBus();
  bus.logger = { error() {} };
  return bus;
}

test('delivers an event to every subscriber of its type and ignores other types', async () => {
  const bus = quietBus();
  const received = [];
  const other = [];
  bus.subscribe(EVENT_TYPE.PAYMENT_COMPLETED, (event) => received.push(event));
  bus.subscribe(EVENT_TYPE.PAYMENT_COMPLETED, async (event) => received.push(event.eventId));
  bus.subscribe(EVENT_TYPE.PAYMENT_FAILED, (event) => other.push(event));

  const event = completed();
  const delivered = await bus.publish(event);

  expect(delivered).toBe(2);
  expect(received).toEqual([event, event.eventId]);
  expect(other).toEqual([]);
});

test('unsubscribing stops later events and unknown types are refused', async () => {
  const bus = quietBus();
  const received = [];
  const unsubscribe = bus.subscribe(EVENT_TYPE.PAYMENT_COMPLETED, (event) => received.push(event));

  await bus.publish(completed());
  unsubscribe();
  await bus.publish(completed());

  expect(received).toHaveLength(1);
  expect(() => bus.subscribe('payment.unknown', () => {})).toThrow('Unknown event type');
  expect(() => bus.subscribe(EVENT_TYPE.PAYMENT_COMPLETED, 'not a function')).toThrow('must be a function');
});

test('a failing subscriber does not break the publisher or other subscribers', async () => {
  const bus = quietBus();
  const errors = [];
  bus.logger = { error: (...args) => errors.push(args) };
  const received = [];
  bus.subscribe(EVENT_TYPE.PAYMENT_COMPLETED, () => { throw new Error('subscriber failed'); });
  bus.subscribe(EVENT_TYPE.PAYMENT_COMPLETED, async () => { throw new Error('async subscriber failed'); });
  bus.subscribe(EVENT_TYPE.PAYMENT_COMPLETED, (event) => received.push(event.eventId));

  const event = completed();
  const delivered = await bus.publish(event);

  expect(delivered).toBe(1);
  expect(received).toEqual([event.eventId]);
  expect(errors).toHaveLength(2);
});

test('refuses an invalid event envelope before sending it', async () => {
  const bus = quietBus();
  await expect(bus.publish({ type: EVENT_TYPE.PAYMENT_COMPLETED })).rejects.toThrow('Invalid event envelope');
  await expect(bus.publish({ ...completed(), type: 'payment.unknown' })).rejects.toThrow('Invalid event envelope');
});

function fakePool() {
  const log = [];
  const client = {
    async query(sql) {
      log.push(sql);
      return { command: sql === 'COMMIT' ? 'COMMIT' : sql };
    },
    release(discard) {
      log.push(discard ? 'RELEASE_DISCARD' : 'RELEASE');
    },
  };
  return { pool: { connect: async () => client }, log };
}

test('EventPublisher sends only after the transaction commits and releases the client', async () => {
  const { pool, log } = fakePool();
  const runner = new TransactionRunner(pool);
  const bus = quietBus();
  const publisher = new EventPublisher(bus);
  publisher.logger = { error() {} };
  bus.subscribe(EVENT_TYPE.PAYMENT_COMPLETED, () => log.push('SUBSCRIBER'));
  const event = completed();

  const result = await runner.run(async (tx) => {
    await publisher.publish(tx, event);
    log.push('WORK');
    return 'saved';
  });
  await settle();

  expect(result).toBe('saved');
  expect(log).toEqual(['BEGIN', 'WORK', 'COMMIT', 'RELEASE', 'SUBSCRIBER']);
});

test('EventPublisher drops the event when the transaction rolls back', async () => {
  const { pool, log } = fakePool();
  const runner = new TransactionRunner(pool);
  const bus = quietBus();
  const publisher = new EventPublisher(bus);
  publisher.logger = { error() {} };
  bus.subscribe(EVENT_TYPE.PAYMENT_COMPLETED, () => log.push('SUBSCRIBER'));

  await expect(runner.run(async (tx) => {
    await publisher.publish(tx, completed());
    throw new Error('work failed');
  })).rejects.toThrow('work failed');
  await settle();

  expect(log).toEqual(['BEGIN', 'ROLLBACK', 'RELEASE']);
});

test('a failing subscriber does not change the committed result', async () => {
  const { pool } = fakePool();
  const runner = new TransactionRunner(pool);
  const bus = quietBus();
  const publisher = new EventPublisher(bus);
  publisher.logger = { error() {} };
  bus.subscribe(EVENT_TYPE.PAYMENT_COMPLETED, () => { throw new Error('provider down'); });

  const result = await runner.run(async (tx) => {
    await publisher.publish(tx, completed());
    return 'committed';
  });
  await settle();

  expect(result).toBe('committed');
});
