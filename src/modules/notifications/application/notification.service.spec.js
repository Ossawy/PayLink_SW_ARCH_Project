import { beforeEach, describe, expect, test } from '@jest/globals';
import { createEvent, EVENT_TYPE } from '../../../shared/contracts/events.js';
import { FakeAccountsPort, FakeTransactionRunner } from '../../../shared/contracts/fakes.js';
import {
  NotificationGateway, SimulatedPushSender, SimulatedSmsSender,
} from '../adapters/simulated-channels.js';
import { NotificationService } from './notification.service.js';

class MemoryNotifications {
  rows = new Map();
  inserted = [];
  claimed = [];

  async insertPending(tx, notification) {
    const key = `${notification.paymentId}:${notification.recipientId}:${notification.eventType}:${notification.channel}`;
    if (this.rows.has(key)) return null;
    const row = {
      id: `notification-${this.rows.size + 1}`, ...notification, status: 'Pending', retryCount: 0,
      firstAttemptAt: null, nextRetryAt: notification.nextRetryAt ?? null,
      lastErrorCode: null, lastErrorMessage: null, deliveredAt: null,
    };
    this.rows.set(key, row);
    this.inserted.push({ ...row });
    return row;
  }

  async claimDue(tx, now, leaseUntil, id = null) {
    this.claimed.push({ id, leaseUntil });
    const row = [...this.rows.values()].find((item) => item.id === id
      && item.status === 'Pending' && item.nextRetryAt && item.nextRetryAt <= now);
    if (!row) return null;
    row.nextRetryAt = leaseUntil;
    return { ...row };
  }

  async markDelivered(tx, id, { now, retryCount = 0 }) {
    const row = [...this.rows.values()].find((item) => item.id === id);
    Object.assign(row, {
      status: 'Delivered', retryCount, deliveredAt: now, nextRetryAt: null,
      firstAttemptAt: row.firstAttemptAt ?? now, lastErrorCode: null, lastErrorMessage: null,
    });
    return row;
  }

  async recordFailure(tx, id, { now, status, retryCount, nextRetryAt, code, message }) {
    const row = [...this.rows.values()].find((item) => item.id === id);
    Object.assign(row, {
      status, retryCount, nextRetryAt, firstAttemptAt: row.firstAttemptAt ?? now,
      lastErrorCode: code, lastErrorMessage: message,
    });
    return row;
  }
}

const payload = {
  paymentId: 'payment-1',
  reference: 'PL-TOPUP-1',
  customerId: 'customer-1',
  billerName: 'ElectroCo',
  billAmount: '350.00',
  serviceFee: '2.50',
  totalAmount: '352.50',
};

let sms;
let push;
let repository;
let service;
let now;

beforeEach(() => {
  now = new Date('2026-01-01T00:00:00.000Z');
  sms = new SimulatedSmsSender();
  push = new SimulatedPushSender();
  repository = new MemoryNotifications();
  service = new NotificationService(
    new FakeAccountsPort([{ id: 'customer-1' }]),
    new NotificationGateway([sms, push]),
    repository,
    new FakeTransactionRunner(),
    { retryDelaysMs: [60_000, 300_000, 900_000] },
    () => now,
  );
  service.logger = { warn() {}, error() {} };
});

describe('payment outcome notifications', () => {
  test('a completed payment creates and delivers one SMS and one push', async () => {
    const result = await service.handlePaymentEvent(createEvent(EVENT_TYPE.PAYMENT_COMPLETED, payload));

    expect(result.created).toBe(2);
    expect([...repository.rows.values()].map((row) => [row.channel, row.status]))
      .toEqual([['SMS', 'Delivered'], ['Push', 'Delivered']]);
    expect(sms.deliveries).toHaveLength(1);
    expect(push.deliveries).toHaveLength(1);
    expect(sms.deliveries[0]).toMatchObject({ destinationRef: '+201000000000' });
    expect(sms.deliveries[0].content).toContain('PL-TOPUP-1');
  });

  test('a failed payment names the payment reference and the refusal reason', async () => {
    await service.handlePaymentEvent(createEvent(EVENT_TYPE.PAYMENT_FAILED, {
      ...payload,
      reasonCode: 'BILL_ALREADY_PAID',
      customerMessage: 'This bill is already paid.',
    }));

    expect(sms.deliveries[0].content).toContain('PL-TOPUP-1');
    expect(sms.deliveries[0].content).toContain('This bill is already paid.');
    expect(push.deliveries[0].content).toContain('This bill is already paid.');
  });

  test('a repeated event creates no new messages', async () => {
    const event = createEvent(EVENT_TYPE.PAYMENT_COMPLETED, payload);

    expect((await service.handlePaymentEvent(event)).created).toBe(2);
    expect((await service.handlePaymentEvent(event)).created).toBe(0);

    expect(repository.rows.size).toBe(2);
    expect(sms.deliveries).toHaveLength(1);
    expect(push.deliveries).toHaveLength(1);
  });

  test('new notifications are saved due and claimed before immediate delivery', async () => {
    await service.handlePaymentEvent(createEvent(EVENT_TYPE.PAYMENT_COMPLETED, payload));

    expect(repository.inserted.map(({ nextRetryAt }) => nextRetryAt)).toEqual([now, now]);
    expect(repository.claimed).toEqual([
      { id: 'notification-1', leaseUntil: new Date(now.getTime() + 60_000) },
      { id: 'notification-2', leaseUntil: new Date(now.getTime() + 60_000) },
    ]);
  });

  test('a non-final event creates no final message', async () => {
    const result = await service.handlePaymentEvent({ type: 'payment.unknown', payload });

    expect(result.created).toBe(0);
    expect(repository.rows.size).toBe(0);
    expect(sms.deliveries).toEqual([]);
  });

  test('a provider failure is recorded and never thrown to the caller', async () => {
    sms.failing = true;

    await expect(service.handlePaymentEvent(createEvent(EVENT_TYPE.PAYMENT_COMPLETED, payload))).resolves.toEqual({ created: 2 });

    const rows = [...repository.rows.values()];
    expect(rows.find((row) => row.channel === 'SMS')).toMatchObject({
      status: 'Pending', lastErrorCode: 'SMS_PROVIDER_DOWN',
    });
    expect(rows.find((row) => row.channel === 'Push').status).toBe('Delivered');
  });
});
