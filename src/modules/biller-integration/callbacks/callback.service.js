import { createHmac, timingSafeEqual } from 'node:crypto';
import { Dependencies, Logger } from '@nestjs/common';
import { OUTCOME_TYPE } from '../../../shared/contracts/data-shapes.js';
import { PAYMENT_OUTCOME_PORT, PAYMENT_QUERY_PORT } from '../../../shared/contracts/ports.js';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { CallbackRepository } from './callback.repository.js';

const DEFAULT_SECRET = 'local-topupnet-callback-secret';

function normalizeCallback(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const { eventId, paymentReference, status, providerReference, errorCode, occurredAt } = body;
  if (typeof paymentReference !== 'string' || !paymentReference.trim() || paymentReference.length > 150) return null;
  if (!['SUCCESS', 'FAILED'].includes(status)) return null;
  if (eventId !== undefined && (typeof eventId !== 'string' || !eventId.trim() || eventId.length > 150)) return null;
  if (providerReference !== undefined && (typeof providerReference !== 'string' || providerReference.length > 150)) return null;
  if (errorCode !== undefined && (typeof errorCode !== 'string' || errorCode.length > 100)) return null;
  const when = occurredAt === undefined ? new Date() : new Date(occurredAt);
  if (Number.isNaN(when.getTime())) return null;

  const outcome = status === 'SUCCESS'
    ? { type: OUTCOME_TYPE.CONFIRMED, billerReference: providerReference, occurredAt: when }
    : {
      type: OUTCOME_TYPE.REFUSED,
      providerErrorCode: errorCode,
      reasonCode: errorCode === 'TN-INVALID-NUMBER' ? 'INVALID_PHONE_NUMBER' : 'TOPUP_FAILED',
      customerMessage: 'The mobile top-up could not be delivered.',
      occurredAt: when,
    };
  const reference = paymentReference.trim();
  const cleanEventId = eventId?.trim() ?? null;
  return {
    paymentReference: reference,
    eventId: cleanEventId,
    errorCode: errorCode ?? null,
    outcome,
    outcomeType: outcome.type,
    deduplicationKey: cleanEventId ?? `${reference}:${status}`,
  };
}

function verifySignature(secret, rawBody, signature) {
  if (typeof signature !== 'string') return false;
  const provided = signature.replace(/^sha256=/i, '').trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(provided)) return false;
  const expected = createHmac('sha256', secret).update(rawBody, 'utf8').digest();
  const actual = Buffer.from(provided, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Verifies, records and applies TopUpNet callbacks. Only the first valid receipt is passed on. */
@Dependencies(PAYMENT_OUTCOME_PORT, PAYMENT_QUERY_PORT, TransactionRunner, CallbackRepository)
export class TopUpNetCallbackService {
  logger = new Logger('TopUpNetCallbackService');

  constructor(outcomes, payments, transactions, receipts) {
    this.outcomes = outcomes;
    this.payments = payments;
    this.transactions = transactions;
    this.receipts = receipts;
    this.secret = process.env.TOPUPNET_CALLBACK_SECRET || DEFAULT_SECRET;
  }

  async receive({ body, rawBody, signature }) {
    const normalized = normalizeCallback(body);
    const raw = Buffer.isBuffer(rawBody)
      ? rawBody.toString('utf8')
      : typeof rawBody === 'string' ? rawBody : JSON.stringify(body ?? {});
    const authenticated = verifySignature(this.secret, raw, signature);
    const billerId = await this.transactions.run((tx) => this.receipts.findTopUpNetBillerId(tx));
    if (!billerId) throw new Error('TopUpNet biller is not configured');

    if (!authenticated || !normalized) {
      const reason = authenticated ? 'INVALID_PAYLOAD' : 'INVALID_SIGNATURE';
      const processedAt = new Date();
      await this.transactions.run((tx) => this.receipts.save(tx, {
        billerId,
        paymentId: null,
        externalEventId: normalized?.eventId ?? null,
        externalReference: normalized?.paymentReference ?? null,
        deduplicationKey: normalized?.deduplicationKey ?? null,
        authenticationResult: authenticated ? 'VALID' : 'INVALID',
        isCanonical: false,
        outcomeType: normalized?.outcomeType ?? null,
        normalizedOutcome: null,
        providerErrorCode: normalized?.errorCode ?? null,
        processingResult: authenticated ? 'InvalidPayload' : 'Rejected',
        receivedAt: processedAt,
        processedAt,
      }));
      this.logger.warn(`Rejected TopUpNet callback: ${reason}`);
      return { accepted: false, reason };
    }

    const payment = await this.payments.getByReference(normalized.paymentReference);
    const receivedAt = new Date();
    const record = {
      billerId,
      paymentId: payment?.id ?? null,
      externalEventId: normalized.eventId,
      externalReference: normalized.paymentReference,
      deduplicationKey: normalized.deduplicationKey,
      authenticationResult: 'VALID',
      outcomeType: normalized.outcomeType,
      normalizedOutcome: {
        ...normalized.outcome, occurredAt: normalized.outcome.occurredAt.toISOString(),
      },
      providerErrorCode: normalized.errorCode,
      receivedAt,
      processedAt: null,
    };
    if (!payment) {
      const processedAt = new Date();
      const receiptId = await this.transactions.run((tx) => this.receipts.save(tx, {
        ...record, isCanonical: false, processingResult: 'Unmatched', processedAt,
      }));
      this.logger.warn(`TopUpNet callback for unknown payment ${normalized.paymentReference}`);
      return { accepted: false, reason: 'UNMATCHED', receiptId };
    }

    let receiptId;
    try {
      receiptId = await this.transactions.run((tx) => this.receipts.save(tx, {
        ...record, isCanonical: true, processingResult: 'Received',
      }));
    } catch (error) {
      if (error.code !== '23505') throw error;
      const processedAt = new Date();
      receiptId = await this.transactions.run((tx) => this.receipts.save(tx, {
        ...record, isCanonical: false, processingResult: 'Duplicate', processedAt,
      }));
      this.logger.warn(`Ignored repeated TopUpNet callback for ${normalized.paymentReference}`);
      return { accepted: true, processed: false, status: 'Duplicate', receiptId };
    }

    const result = await this.outcomes.applyOutcome({
      paymentReference: normalized.paymentReference,
      outcome: normalized.outcome,
      source: 'Callback',
      evidenceId: receiptId,
    });
    const processingResult = result.applied ? 'Processed' : 'Ignored';
    await this.transactions.run((tx) => this.receipts.markProcessed(tx, receiptId, processingResult, new Date()));
    if (!result.applied) {
      this.logger.warn(`Ignored TopUpNet callback for ${normalized.paymentReference}: ${result.ignoredReason}`);
    }
    return { accepted: true, processed: result.applied, status: result.status, receiptId };
  }
}
