import { createHmac } from 'node:crypto';
import { beforeEach, describe, expect, test } from '@jest/globals';
import {
  FakePaymentOutcomePort, FakePaymentQueryPort, FakeTransactionRunner,
} from '../../../shared/contracts/fakes.js';
import { TopUpNetCallbackService } from './callback.service.js';

const SECRET = 'unit-test-topupnet-callback-secret';
const PAYMENT = {
  id: 'payment-1', reference: 'PL-TOPUP-1', billerId: 'biller-topup', status: 'SentToBiller',
};

class MemoryReceipts {
  rows = [];

  async findTopUpNetBillerId() {
    return 'biller-topup';
  }

  async save(tx, receipt) {
    const duplicate = receipt.isCanonical
      && this.rows.some((row) => row.isCanonical && row.paymentId === receipt.paymentId);
    if (duplicate) {
      const error = new Error('duplicate canonical callback');
      error.code = '23505';
      throw error;
    }
    const id = `receipt-${this.rows.length + 1}`;
    this.rows.push({ id, ...receipt });
    return id;
  }

  async markProcessed(tx, id, result, at) {
    const row = this.rows.find((item) => item.id === id);
    row.processingResult = result;
    row.processedAt = at;
  }
}

const sign = (rawBody) => createHmac('sha256', SECRET).update(rawBody).digest('hex');

function callback(overrides = {}) {
  return {
    eventId: 'event-1',
    paymentReference: PAYMENT.reference,
    status: 'SUCCESS',
    providerReference: 'TN-1',
    occurredAt: '2026-12-17T10:00:00.000Z',
    ...overrides,
  };
}

let service;
let receipts;
let outcomes;
let applied;

beforeEach(() => {
  process.env.TOPUPNET_CALLBACK_SECRET = SECRET;
  receipts = new MemoryReceipts();
  const fake = new FakePaymentOutcomePort();
  applied = [];
  outcomes = {
    async applyOutcome(report) {
      applied.push(report);
      return fake.applyOutcome(report);
    },
  };
  service = new TopUpNetCallbackService(
    outcomes, new FakePaymentQueryPort([PAYMENT]), new FakeTransactionRunner(), receipts,
  );
});

function receiveRaw(raw, signature = sign(raw)) {
  return service.receive({ body: JSON.parse(raw), rawBody: raw, signature });
}

describe('TopUpNetCallbackService', () => {
  test('verifies the exact raw body and applies a confirmed callback once', async () => {
    const raw = JSON.stringify(callback(), null, 2);
    const result = await receiveRaw(raw);

    expect(result).toEqual({
      accepted: true, processed: true, status: 'Completed', receiptId: 'receipt-1',
    });
    expect(applied).toHaveLength(1);
    expect(applied[0]).toMatchObject({
      paymentReference: PAYMENT.reference,
      source: 'Callback',
      evidenceId: 'receipt-1',
      outcome: { type: 'Confirmed', billerReference: 'TN-1' },
    });
    expect(applied[0].outcome.occurredAt).toEqual(new Date('2026-12-17T10:00:00.000Z'));
    expect(receipts.rows[0]).toMatchObject({
      billerId: 'biller-topup',
      paymentId: PAYMENT.id,
      externalEventId: 'event-1',
      externalReference: PAYMENT.reference,
      deduplicationKey: 'event-1',
      authenticationResult: 'VALID',
      isCanonical: true,
      outcomeType: 'Confirmed',
      providerErrorCode: null,
      processingResult: 'Processed',
    });
    expect(receipts.rows[0].processedAt).toBeInstanceOf(Date);
  });

  test('rejects a signature that covers different whitespace than the raw body', async () => {
    const raw = JSON.stringify(callback(), null, 2);
    const result = await receiveRaw(raw, sign(JSON.stringify(callback())));

    expect(result).toEqual({ accepted: false, reason: 'INVALID_SIGNATURE' });
    expect(applied).toHaveLength(0);
    expect(receipts.rows[0]).toMatchObject({
      authenticationResult: 'INVALID', processingResult: 'Rejected', isCanonical: false,
    });
  });

  test('maps a failed callback to Refused with a customer message', async () => {
    const raw = JSON.stringify(callback({
      status: 'FAILED', providerReference: undefined, errorCode: 'TN-DELIVERY-FAILED',
    }));
    const result = await receiveRaw(raw);

    expect(result).toMatchObject({ accepted: true, processed: true, status: 'Refunded' });
    expect(applied[0].outcome).toMatchObject({
      type: 'Refused',
      providerErrorCode: 'TN-DELIVERY-FAILED',
      reasonCode: 'TOPUP_FAILED',
      customerMessage: 'The mobile top-up could not be delivered.',
    });
    expect(receipts.rows[0]).toMatchObject({
      outcomeType: 'Refused', providerErrorCode: 'TN-DELIVERY-FAILED',
    });
  });

  test('maps an invalid phone number failure to its reason code', async () => {
    const raw = JSON.stringify(callback({
      status: 'FAILED', providerReference: undefined, errorCode: 'TN-INVALID-NUMBER',
    }));
    await receiveRaw(raw);
    expect(applied[0].outcome).toMatchObject({
      type: 'Refused', reasonCode: 'INVALID_PHONE_NUMBER',
    });
  });

  test('refuses an unsigned callback and records the rejected receipt', async () => {
    const raw = JSON.stringify(callback({ eventId: 'event-unsigned' }));
    const result = await service.receive({
      body: JSON.parse(raw), rawBody: raw, signature: undefined,
    });

    expect(result).toEqual({ accepted: false, reason: 'INVALID_SIGNATURE' });
    expect(applied).toHaveLength(0);
    expect(receipts.rows).toHaveLength(1);
    expect(receipts.rows[0]).toMatchObject({
      paymentId: null,
      externalEventId: 'event-unsigned',
      externalReference: PAYMENT.reference,
      authenticationResult: 'INVALID',
      processingResult: 'Rejected',
      isCanonical: false,
    });
  });

  test('records a signed callback with an invalid payload', async () => {
    const raw = JSON.stringify({
      eventId: 'event-shape', paymentReference: PAYMENT.reference, status: 'MAYBE',
    });
    const result = await receiveRaw(raw);

    expect(result).toEqual({ accepted: false, reason: 'INVALID_PAYLOAD' });
    expect(applied).toHaveLength(0);
    expect(receipts.rows[0]).toMatchObject({
      authenticationResult: 'VALID', processingResult: 'InvalidPayload', isCanonical: false,
    });
  });

  test('records an unmatched callback without applying it', async () => {
    const raw = JSON.stringify(callback({
      paymentReference: 'PL-MISSING', eventId: 'event-unmatched',
    }));
    const result = await receiveRaw(raw);

    expect(result).toMatchObject({
      accepted: false, reason: 'UNMATCHED', receiptId: 'receipt-1',
    });
    expect(applied).toHaveLength(0);
    expect(receipts.rows[0]).toMatchObject({
      paymentId: null,
      externalReference: 'PL-MISSING',
      authenticationResult: 'VALID',
      processingResult: 'Unmatched',
      isCanonical: false,
    });
  });

  test('ignores and records a repeated callback with the same event id', async () => {
    const raw = JSON.stringify(callback());
    const first = await receiveRaw(raw);
    const second = await receiveRaw(raw);

    expect(first).toMatchObject({ processed: true, status: 'Completed' });
    expect(second).toEqual({
      accepted: true, processed: false, status: 'Duplicate', receiptId: 'receipt-2',
    });
    expect(applied).toHaveLength(1);
    expect(receipts.rows).toHaveLength(2);
    expect(receipts.rows[1]).toMatchObject({
      externalEventId: 'event-1',
      externalReference: PAYMENT.reference,
      authenticationResult: 'VALID',
      processingResult: 'Duplicate',
      isCanonical: false,
      processedAt: expect.any(Date),
    });
  });

  test('ignores a second callback for the same payment even with a new event id', async () => {
    await receiveRaw(JSON.stringify(callback()));
    const result = await receiveRaw(JSON.stringify(callback({ eventId: 'event-2' })));

    expect(result).toMatchObject({
      accepted: true, processed: false, status: 'Duplicate', receiptId: 'receipt-2',
    });
    expect(applied).toHaveLength(1);
    expect(receipts.rows[1]).toMatchObject({
      externalEventId: 'event-2', processingResult: 'Duplicate', isCanonical: false,
    });
  });

  test('marks a first callback Ignored when the payment is already final', async () => {
    const finalOutcomes = {
      async applyOutcome() {
        return { applied: false, status: 'Completed', ignoredReason: 'PAYMENT_ALREADY_FINAL' };
      },
    };
    service = new TopUpNetCallbackService(
      finalOutcomes, new FakePaymentQueryPort([PAYMENT]), new FakeTransactionRunner(), receipts,
    );
    const result = await receiveRaw(JSON.stringify(callback()));

    expect(result).toMatchObject({
      accepted: true, processed: false, status: 'Completed',
    });
    expect(receipts.rows[0]).toMatchObject({
      isCanonical: true, processingResult: 'Ignored', processedAt: expect.any(Date),
    });
  });
});
