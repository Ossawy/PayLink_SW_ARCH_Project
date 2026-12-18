import { describe, expect, it, jest } from '@jest/globals';
import { createEvent, EVENT_TYPE } from './shared/contracts/events.js';
import { WorkerConsumers } from './worker-consumers.js';

describe('WorkerConsumers', () => {
  it('routes payment events to NotificationService, reconciliation.requested to ReconciliationService, and outcomes to PaymentOutcomePort', async () => {
    const handlers = new Map();
    const broker = {
      consume: jest.fn(async (queue, handler) => {
        handlers.set(queue, handler);
        return async () => {};
      }),
    };
    const notifications = { handlePaymentEvent: jest.fn(async () => {}) };
    const reconciliation = { runForBiller: jest.fn(async () => ({ id: 'rep-1', results: [] })) };
    const paymentOutcomes = { applyOutcome: jest.fn(async () => ({ applied: true, status: 'Completed' })) };

    const consumers = new WorkerConsumers(broker, notifications, reconciliation, paymentOutcomes);
    await consumers.onApplicationBootstrap();

    const completed = createEvent(EVENT_TYPE.PAYMENT_COMPLETED, {
      paymentId: 'p-1',
      reference: 'PAY-1',
      customerId: 'c-1',
      billerName: 'ElectroCo',
      billAmount: '350.00',
      serviceFee: '2.50',
      totalAmount: '352.50',
    });
    await handlers.get('paylink.notifications')(completed);
    expect(notifications.handlePaymentEvent).toHaveBeenCalledWith(completed);

    const reconReq = createEvent(EVENT_TYPE.RECONCILIATION_REQUESTED, {
      billerId: 'b-1',
      settlementDate: '2026-12-17',
      sourceReference: 'electroco-2026-12-17.csv',
    });
    await handlers.get('paylink.reconciliation')(reconReq);
    expect(reconciliation.runForBiller).toHaveBeenCalledWith(expect.objectContaining({
      billerId: 'b-1',
      settlementDate: '2026-12-17',
      sourceReference: 'electroco-2026-12-17.csv',
      publishOutcomesAsEvents: true,
    }));

    const outcomeFound = createEvent(EVENT_TYPE.RECONCILIATION_OUTCOME_FOUND, {
      paymentReference: 'PAY-1',
      outcome: { type: 'Confirmed', occurredAt: '2026-12-18T00:05:00.000Z' },
      evidenceId: 'sr-1',
    });
    await handlers.get('paylink.payment-outcomes')(outcomeFound);
    expect(paymentOutcomes.applyOutcome).toHaveBeenCalledWith(expect.objectContaining({
      paymentReference: 'PAY-1',
      source: 'Settlement',
      evidenceId: 'sr-1',
    }));

    await consumers.beforeApplicationShutdown();
  });
});
