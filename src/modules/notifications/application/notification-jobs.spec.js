import { beforeEach, describe, expect, test } from '@jest/globals';
import { createEvent, EVENT_TYPE } from '../../../shared/contracts/events.js';
import { FakeAccountsPort, FakeTransactionRunner } from '../../../shared/contracts/fakes.js';
import {
  NotificationGateway, SimulatedPushSender, SimulatedSmsSender,
} from '../adapters/simulated-channels.js';
import { NotificationService } from './notification.service.js';
import { NotificationJobs } from './notification-jobs.js';
import { loadNotificationSettings } from '../domain/notification-settings.js';

class MemoryNotifications {
  rows = new Map();
  nextId = 1;

  async insertPending(tx, notification) {
    const key = `${notification.paymentId}:${notification.recipientId}:${notification.eventType}:${notification.channel}`;
    if (this.rows.has(key)) return null;
    const row = {
      id: `notification-${this.nextId++}`, ...notification, status: 'Pending', retryCount: 0,
      firstAttemptAt: null, nextRetryAt: notification.nextRetryAt ?? null,
      lastErrorCode: null, lastErrorMessage: null, deliveredAt: null,
    };
    this.rows.set(key, row);
    return { ...row };
  }

  async markDelivered(tx, id, { now, retryCount = 0 }) {
    const row = this.#find(id);
    Object.assign(row, {
      status: 'Delivered', retryCount, deliveredAt: now, nextRetryAt: null,
      firstAttemptAt: row.firstAttemptAt ?? now, lastErrorCode: null, lastErrorMessage: null,
    });
    return { ...row };
  }

  async recordFailure(tx, id, { now, status, retryCount, nextRetryAt, code, message }) {
    const row = this.#find(id);
    Object.assign(row, {
      status, retryCount, nextRetryAt, firstAttemptAt: row.firstAttemptAt ?? now,
      lastErrorCode: code, lastErrorMessage: message,
    });
    return { ...row };
  }

  async claimNextDue(tx, now, leaseUntil) {
    const due = [...this.rows.values()]
      .filter((row) => row.status === 'Pending' && row.nextRetryAt && row.nextRetryAt <= now)
      .sort((left, right) => left.nextRetryAt - right.nextRetryAt)[0];
    if (!due) return null;
    due.nextRetryAt = leaseUntil;
    return { ...due };
  }

  async claimDue(tx, now, leaseUntil, id = null) {
    if (id) {
      const row = this.rows.get([...this.rows.keys()].find((key) => this.rows.get(key).id === id));
      if (!row || row.status !== 'Pending' || !row.nextRetryAt || row.nextRetryAt > now) return null;
      row.nextRetryAt = leaseUntil;
      return { ...row };
    }
    return this.claimNextDue(tx, now, leaseUntil);
  }

  byChannel(channel) {
    return [...this.rows.values()].find((row) => row.channel === channel);
  }

  #find(id) {
    const row = [...this.rows.values()].find((item) => item.id === id);
    if (!row) throw new Error(`Unknown notification ${id}`);
    return row;
  }
}

class CountingSmsSender extends SimulatedSmsSender {
  attempts = 0;

  async send(message) {
    this.attempts += 1;
    return super.send(message);
  }
}

const payload = {
  paymentId: 'payment-1', reference: 'PL-TOPUP-1', customerId: 'customer-1', billerName: 'ElectroCo',
  billAmount: '350.00', serviceFee: '2.50', totalAmount: '352.50',
};

let now;
let repository;
let sms;
let push;
let service;

const clock = () => now;
const at = (milliseconds) => new Date(now.getTime() + milliseconds);

beforeEach(() => {
  now = new Date('2026-01-01T00:00:00.000Z');
  repository = new MemoryNotifications();
  sms = new CountingSmsSender();
  push = new SimulatedPushSender();
  const gateway = new NotificationGateway([sms, push]);
  const settings = { retryDelaysMs: [10_000, 20_000, 30_000] };
  service = new NotificationService(
    new FakeAccountsPort([{ id: 'customer-1' }]),
    gateway,
    repository,
    new FakeTransactionRunner(),
    settings,
    clock,
  );
  service.logger = { warn() {}, error() {} };
});

function newJob() {
  const job = new NotificationJobs(repository, new FakeTransactionRunner(), service, { retryDelaysMs: [10_000, 20_000, 30_000] }, clock);
  job.logger = { error() {} };
  return job;
}

describe('notification retries with a fake clock', () => {
  test('an initial failure schedules the next retry and a successful retry stops further work', async () => {
    sms.failing = true;
    await service.handlePaymentEvent(createEvent(EVENT_TYPE.PAYMENT_COMPLETED, payload));

    expect(repository.byChannel('SMS')).toMatchObject({
      status: 'Pending',
      retryCount: 0,
      firstAttemptAt: new Date('2026-01-01T00:00:00.000Z'),
      nextRetryAt: new Date('2026-01-01T00:00:10.000Z'),
      lastErrorCode: 'SMS_PROVIDER_DOWN',
    });
    expect(repository.byChannel('Push')).toMatchObject({
      status: 'Delivered', retryCount: 0, nextRetryAt: null,
    });

    await newJob().run(at(9_999));
    expect(sms.attempts).toBe(1);
    expect(repository.byChannel('SMS').retryCount).toBe(0);

    sms.failing = false;
    now = at(10_000);
    await newJob().run(now);

    expect(sms.attempts).toBe(2);
    expect(repository.byChannel('SMS')).toMatchObject({
      status: 'Delivered', retryCount: 1, deliveredAt: now, nextRetryAt: null,
      lastErrorCode: null, lastErrorMessage: null,
    });

    await newJob().run(at(3_600_000));
    expect(sms.attempts).toBe(2);
  });

  test('one first try plus three retries ends Undelivered and keeps saved schedule across a new job', async () => {
    sms.failing = true;
    await service.handlePaymentEvent(createEvent(EVENT_TYPE.PAYMENT_COMPLETED, payload));
    expect(sms.attempts).toBe(1);

    now = at(10_000);
    await newJob().run(now);
    expect(sms.attempts).toBe(2);
    expect(repository.byChannel('SMS')).toMatchObject({
      status: 'Pending', retryCount: 1, nextRetryAt: at(20_000),
      lastErrorCode: 'SMS_PROVIDER_DOWN',
    });

    now = at(20_000);
    await newJob().run(now);
    expect(sms.attempts).toBe(3);
    expect(repository.byChannel('SMS')).toMatchObject({
      status: 'Pending', retryCount: 2, nextRetryAt: at(30_000),
    });

    now = at(30_000);
    await newJob().run(now);
    expect(sms.attempts).toBe(4);
    expect(repository.byChannel('SMS')).toMatchObject({
      status: 'Undelivered', retryCount: 3, nextRetryAt: null,
      lastErrorCode: 'SMS_PROVIDER_DOWN',
    });

    await newJob().run(at(86_400_000));
    expect(sms.attempts).toBe(4);
  });

  test('a committed notification left unsent is picked up as an initial attempt with all three retries', async () => {
    sms.failing = true;
    const committed = await repository.insertPending(new FakeTransactionRunner(), {
      paymentId: payload.paymentId,
      recipientId: payload.customerId,
      eventType: 'PaymentCompleted',
      channel: 'SMS',
      destinationRef: '+201000000000',
      templateKey: 'payment_completed_sms',
      renderedSubject: null,
      messageContent: `PayLink: payment ${payload.reference} completed.`,
      nextRetryAt: now,
    });

    expect(committed).toMatchObject({
      status: 'Pending', retryCount: 0, firstAttemptAt: null, nextRetryAt: now,
    });

    await newJob().run(now);
    expect(sms.attempts).toBe(1);
    expect(repository.byChannel('SMS')).toMatchObject({
      status: 'Pending',
      retryCount: 0,
      firstAttemptAt: now,
      nextRetryAt: at(10_000),
      lastErrorCode: 'SMS_PROVIDER_DOWN',
    });

    now = at(10_000);
    await newJob().run(now);
    expect(sms.attempts).toBe(2);
    expect(repository.byChannel('SMS')).toMatchObject({
      status: 'Pending', retryCount: 1, nextRetryAt: at(20_000),
    });

    now = at(20_000);
    await newJob().run(now);
    expect(sms.attempts).toBe(3);
    expect(repository.byChannel('SMS')).toMatchObject({
      status: 'Pending', retryCount: 2, nextRetryAt: at(30_000),
    });

    now = at(30_000);
    await newJob().run(now);
    expect(sms.attempts).toBe(4);
    expect(repository.byChannel('SMS')).toMatchObject({
      status: 'Undelivered', retryCount: 3, nextRetryAt: null, lastErrorCode: 'SMS_PROVIDER_DOWN',
    });

    await newJob().run(at(86_400_000));
    expect(sms.attempts).toBe(4);
  });

  test('retry delays come from configuration loaded from the environment', () => {
    expect(loadNotificationSettings({ NOTIFICATION_RETRY_DELAYS_SECONDS: '5,10,15' }).retryDelaysMs)
      .toEqual([5_000, 10_000, 15_000]);
    expect(() => loadNotificationSettings({ NOTIFICATION_RETRY_DELAYS_SECONDS: '5,10' }))
      .toThrow('NOTIFICATION_RETRY_DELAYS_SECONDS');
  });
});
