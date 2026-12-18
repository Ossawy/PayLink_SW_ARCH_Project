import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import amqplib from 'amqplib';
import pg from 'pg';
import { createEvent, EVENT_EXCHANGE, EVENT_TYPE } from '../../src/shared/contracts/events.js';
import { runMigrations } from '../../src/shared/database/migrate.js';
import { TransactionRunner } from '../../src/shared/database/transaction-runner.js';
import { EventBus } from '../../src/shared/events/event-bus.js';
import { EventPublisher } from '../../src/shared/events/event-publisher.js';
import { OutboxRelay } from '../../src/shared/events/outbox-relay.js';
import { OutboxRepository } from '../../src/shared/events/outbox.repository.js';
import { QUEUES, RabbitMqBroker } from '../../src/shared/events/rabbitmq.broker.js';

const dbUrl = process.env.PAYLINK_H1_TEST_DATABASE_URL;
const rabbitUrl = process.env.PAYLINK_TEST_RABBITMQ_URL;
const describeWithInfra = dbUrl && rabbitUrl ? describe : describe.skip;

async function onServer(sql) {
  const client = new pg.Client({ connectionString: dbUrl });
  await client.connect();
  try {
    await client.query(sql);
  } finally {
    await client.end();
  }
}

describeWithInfra('Outbox, RabbitMQ broker and worker integration', () => {
  let database;
  let pool;
  let transactions;
  let outbox;
  let broker;

  beforeAll(async () => {
    database = `paylink_ob_${randomUUID().replaceAll('-', '')}`;
    await onServer(`CREATE DATABASE ${database}`);
    const url = new URL(dbUrl);
    url.pathname = database;
    pool = new pg.Pool({ connectionString: url.href });
    await runMigrations(pool);
    transactions = new TransactionRunner(pool);
    outbox = new OutboxRepository();
    broker = new RabbitMqBroker({ url: rabbitUrl, maxConsumerAttempts: 2 });
    await broker.connect();
  });

  afterAll(async () => {
    await broker?.close();
    await pool?.end();
    if (database) await onServer(`DROP DATABASE ${database}`);
  });

  it('leaves no outbox row when a transaction rolls back, and publishes committed rows once across two relays', async () => {
    const publisher = new EventPublisher(new EventBus(), outbox, { transport: 'rabbitmq' });
    const rolledBackEvent = createEvent(EVENT_TYPE.RECONCILIATION_REQUESTED, {
      billerId: randomUUID(),
      settlementDate: '2026-12-17',
      sourceReference: 'rolled-back.csv',
    });

    await expect(transactions.run(async (tx) => {
      await publisher.publish(tx, rolledBackEvent);
      throw new Error('simulated rollback');
    })).rejects.toThrow('simulated rollback');

    const { rows: afterRollback } = await pool.query(
      'SELECT * FROM outbox_events WHERE event_key = $1',
      [rolledBackEvent.eventId],
    );
    expect(afterRollback).toHaveLength(0);

    const committedEvent = createEvent(EVENT_TYPE.RECONCILIATION_REQUESTED, {
      billerId: randomUUID(),
      settlementDate: '2026-12-17',
      sourceReference: 'committed.csv',
    });
    await transactions.run((tx) => publisher.publish(tx, committedEvent));

    const relayA = new OutboxRelay(outbox, transactions, broker);
    const relayB = new OutboxRelay(outbox, transactions, broker);
    const now = new Date();
    const [a, b] = await Promise.all([relayA.runOnce(now), relayB.runOnce(now)]);
    expect(a + b).toBe(1);

    const { rows: [saved] } = await pool.query(
      'SELECT status, processed_at AS "processedAt" FROM outbox_events WHERE event_key = $1',
      [committedEvent.eventId],
    );
    expect(saved.status).toBe('Processed');
    expect(saved.processedAt).not.toBeNull();
  });

  it('delivers queued messages after a consumer starts and routes poison messages to the DLQ without blocking others', async () => {
    const poisonEvent = createEvent(EVENT_TYPE.RECONCILIATION_REQUESTED, {
      billerId: randomUUID(),
      settlementDate: '2026-12-17',
      sourceReference: 'poison.csv',
    });
    const goodEvent = createEvent(EVENT_TYPE.RECONCILIATION_REQUESTED, {
      billerId: randomUUID(),
      settlementDate: '2026-12-17',
      sourceReference: 'good.csv',
    });

    // Publish while no consumer is running (simulates stopped worker)
    await broker.publish(poisonEvent);
    await broker.publish(goodEvent);

    const handledGood = [];
    const stop = await broker.consume(QUEUES.RECONCILIATION, async (event) => {
      if (event.payload.sourceReference === 'poison.csv') {
        throw new Error('permanent poison failure');
      }
      if (event.payload.sourceReference === 'good.csv') {
        handledGood.push(event.eventId);
      }
    });

    // Wait up to 3s for both messages to be processed
    const deadline = Date.now() + 3_000;
    while (handledGood.length === 0 && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    await stop();

    expect(handledGood).toEqual([goodEvent.eventId]);

    // Verify poison message landed in the DLQ
    const conn = await amqplib.connect(rabbitUrl);
    const ch = await conn.createChannel();
    const dlqMsg = await ch.get(QUEUES.DEAD_LETTER, { noAck: true });
    await ch.close();
    await conn.close();
    expect(dlqMsg).not.toBe(false);
    expect(JSON.parse(dlqMsg.content.toString('utf8')).eventId).toBe(poisonEvent.eventId);
  });

  it('rejects unroutable publishes when a binding is missing and leaves the outbox row Pending for recovery', async () => {
    const publisher = new EventPublisher(new EventBus(), outbox, { transport: 'rabbitmq' });
    const unroutableEvent = createEvent(EVENT_TYPE.RECONCILIATION_REQUESTED, {
      billerId: randomUUID(),
      settlementDate: '2026-12-18',
      sourceReference: 'missing-binding.csv',
    });

    const adminConn = await amqplib.connect(rabbitUrl);
    const adminCh = await adminConn.createChannel();
    await adminCh.unbindQueue(QUEUES.RECONCILIATION, EVENT_EXCHANGE, EVENT_TYPE.RECONCILIATION_REQUESTED);
    try {
      await transactions.run((tx) => publisher.publish(tx, unroutableEvent));

      const relay = new OutboxRelay(outbox, transactions, broker);
      const processed = await relay.runOnce(new Date());
      expect(processed).toBe(0);

      const { rows: [saved] } = await pool.query(
        'SELECT status, attempt_count AS "attemptCount", last_error AS "lastError", processed_at AS "processedAt" FROM outbox_events WHERE event_key = $1',
        [unroutableEvent.eventId],
      );
      expect(saved.status).toBe('Pending');
      expect(saved.attemptCount).toBe(1);
      expect(saved.lastError).toMatch(/Unroutable event/);
      expect(saved.processedAt).toBeNull();
    } finally {
      await adminCh.bindQueue(QUEUES.RECONCILIATION, EVENT_EXCHANGE, EVENT_TYPE.RECONCILIATION_REQUESTED);
      await adminCh.close();
      await adminConn.close();
    }
  });
});
