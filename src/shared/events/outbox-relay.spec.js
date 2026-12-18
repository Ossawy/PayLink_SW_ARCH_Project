import { describe, expect, it, jest } from '@jest/globals';
import { createEvent, EVENT_TYPE } from '../contracts/events.js';
import { OutboxRelay } from './outbox-relay.js';

function createMemoryOutbox() {
  const rows = [];
  return {
    rows,
    async insert(_tx, { event }) {
      rows.push({
        id: `ob-${rows.length + 1}`,
        eventKey: event.eventId,
        eventType: event.type,
        payload: event,
        status: 'Pending',
        attemptCount: 0,
        availableAt: new Date(0),
        claimToken: null,
        claimedUntil: null,
        lastError: null,
        processedAt: null,
      });
    },
    async claimBatch(_tx, { limit, claimToken, leaseUntil, now }) {
      const due = rows
        .filter((row) => (row.status === 'Pending' && row.availableAt <= now)
          || (row.status === 'Claimed' && row.claimedUntil <= now))
        .slice(0, limit);
      for (const row of due) {
        row.status = 'Claimed';
        row.claimToken = claimToken;
        row.claimedUntil = leaseUntil;
        row.attemptCount += 1;
      }
      return due.map((row) => ({ ...row }));
    },
    async markProcessed(_tx, { id, claimToken, now }) {
      const row = rows.find((item) => item.id === id && item.claimToken === claimToken);
      if (!row) return;
      row.status = 'Processed';
      row.claimToken = null;
      row.claimedUntil = null;
      row.processedAt = now;
      row.lastError = null;
    },
    async releaseForRetry(_tx, { id, claimToken, nextAvailableAt, error }) {
      const row = rows.find((item) => item.id === id && item.claimToken === claimToken);
      if (!row) return;
      row.claimToken = null;
      row.claimedUntil = null;
      row.lastError = error;
      row.status = 'Pending';
      row.availableAt = nextAvailableAt;
    },
    async markNeedsReview(_tx, { id, claimToken, error }) {
      const row = rows.find((item) => item.id === id && item.claimToken === claimToken);
      if (!row) return;
      row.claimToken = null;
      row.claimedUntil = null;
      row.lastError = error;
      row.status = 'NeedsReview';
    },
  };
}

describe('OutboxRelay', () => {
  const sampleEvent = createEvent(EVENT_TYPE.PAYMENT_COMPLETED, {
    paymentId: '00000000-0000-4000-8000-000000000001',
    reference: 'PAY-1',
    customerId: '00000000-0000-4000-8000-000000000002',
    billerName: 'ElectroCo',
    billAmount: '350.00',
    serviceFee: '2.50',
    totalAmount: '352.50',
  });

  it('publishes pending outbox rows to the broker and marks them Processed', async () => {
    const outbox = createMemoryOutbox();
    await outbox.insert({}, { event: sampleEvent });
    const transactions = { run: (work) => work({}) };
    const broker = { publish: jest.fn(async () => {}) };
    const relay = new OutboxRelay(outbox, transactions, broker, { maxAttempts: 3, retryDelayMs: 5_000 });

    const count = await relay.runOnce(new Date('2026-12-18T10:00:00Z'));

    expect(count).toBe(1);
    expect(broker.publish).toHaveBeenCalledTimes(1);
    expect(broker.publish).toHaveBeenCalledWith(sampleEvent);
    expect(outbox.rows[0].status).toBe('Processed');
    expect(outbox.rows[0].processedAt).toBeInstanceOf(Date);
  });

  it('keeps rows Pending across prolonged RabbitMQ outages and publishes once RabbitMQ returns', async () => {
    const outbox = createMemoryOutbox();
    await outbox.insert({}, { event: sampleEvent });
    const transactions = { run: (work) => work({}) };
    let brokerUp = false;
    const broker = {
      publish: jest.fn(async () => {
        if (!brokerUp) throw new Error('RabbitMQ unavailable');
      }),
    };
    const relay = new OutboxRelay(outbox, transactions, broker, { retryDelayMs: 1_000, maxRetryDelayMs: 5_000 });

    // Simulate 10 consecutive failed attempts while RabbitMQ is down (> 2 minutes)
    let now = new Date('2026-12-18T10:00:00Z');
    for (let i = 0; i < 10; i += 1) {
      await relay.runOnce(now);
      expect(outbox.rows[0].status).toBe('Pending');
      expect(outbox.rows[0].lastError).toMatch(/RabbitMQ unavailable/);
      now = new Date(now.getTime() + 10_000);
    }

    // RabbitMQ comes back: the row is published and marked Processed
    brokerUp = true;
    const count = await relay.runOnce(now);
    expect(count).toBe(1);
    expect(outbox.rows[0].status).toBe('Processed');
    expect(outbox.rows[0].attemptCount).toBe(11);
  });

  it('marks permanently broken outbox payloads as NeedsReview without calling the broker', async () => {
    const outbox = createMemoryOutbox();
    outbox.rows.push({
      id: 'ob-broken',
      eventKey: 'broken-1',
      eventType: 'payment.completed',
      payload: '{not-valid-json',
      status: 'Pending',
      attemptCount: 0,
      availableAt: new Date(0),
      claimToken: null,
      claimedUntil: null,
      lastError: null,
      processedAt: null,
    });
    const transactions = { run: (work) => work({}) };
    const broker = { publish: jest.fn(async () => {}) };
    const relay = new OutboxRelay(outbox, transactions, broker);

    const count = await relay.runOnce(new Date('2026-12-18T10:00:00Z'));

    expect(count).toBe(0);
    expect(broker.publish).not.toHaveBeenCalled();
    expect(outbox.rows[0].status).toBe('NeedsReview');
  });

  it('prevents two concurrent relays from publishing the same claimed row twice', async () => {
    const outbox = createMemoryOutbox();
    await outbox.insert({}, { event: sampleEvent });
    const transactions = { run: (work) => work({}) };
    const broker = { publish: jest.fn(async () => {}) };
    const relayA = new OutboxRelay(outbox, transactions, broker);
    const relayB = new OutboxRelay(outbox, transactions, broker);
    const now = new Date('2026-12-18T10:00:00Z');

    const [a, b] = await Promise.all([relayA.runOnce(now), relayB.runOnce(now)]);

    expect(a + b).toBe(1);
    expect(broker.publish).toHaveBeenCalledTimes(1);
  });
});
