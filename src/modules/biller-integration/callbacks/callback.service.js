import { createHmac, timingSafeEqual } from 'node:crypto';
import { Dependencies, Logger } from '@nestjs/common';
import { OUTCOME_TYPE, PAYMENT_STATUS } from '../../../shared/contracts/data-shapes.js';
import { PAYMENT_OUTCOME_PORT, PAYMENT_QUERY_PORT } from '../../../shared/contracts/ports.js';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { CallbackRepository } from './callback.repository.js';

const DEFAULT_SECRET = 'local-topupnet-callback-secret';
const FINAL_STATUS = {
  [OUTCOME_TYPE.CONFIRMED]: PAYMENT_STATUS.COMPLETED,
  [OUTCOME_TYPE.REFUSED]: PAYMENT_STATUS.REFUNDED,
};

function callbackSecret(environment) {
  const value = environment.TOPUPNET_CALLBACK_SECRET?.trim();
  if (environment.NODE_ENV === 'production' && (!value || value === DEFAULT_SECRET)) {
    throw new Error('TOPUPNET_CALLBACK_SECRET must be set to a secret in production');
  }
  if (value && value !== DEFAULT_SECRET && Buffer.byteLength(value) < 32) {
    throw new Error('TOPUPNET_CALLBACK_SECRET must contain at least 32 bytes');
  }
  return value || DEFAULT_SECRET;
}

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

function storedOutcome(normalizedOutcome) {
  if (!normalizedOutcome || typeof normalizedOutcome !== 'object') return null;
  const { occurredAt, ...rest } = normalizedOutcome;
  const when = occurredAt === undefined ? new Date() : new Date(occurredAt);
  if (Number.isNaN(when.getTime())) return null;
  return { ...rest, occurredAt: when };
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

  constructor(outcomes, payments, transactions, receipts, environment = process.env) {
    this.outcomes = outcomes;
    this.payments = payments;
    this.transactions = transactions;
    this.receipts = receipts;
    this.secret = callbackSecret(environment);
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
    const ownedPayment = payment?.billerId === billerId ? payment : null;
    const receivedAt = new Date();
    const record = {
      billerId,
      paymentId: ownedPayment?.id ?? null,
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
    if (!ownedPayment) {
      const processedAt = new Date();
      const receiptId = await this.transactions.run((tx) => this.receipts.save(tx, {
        ...record, isCanonical: false, processingResult: 'Unmatched', processedAt,
      }));
      if (payment) {
        this.logger.warn(`TopUpNet callback matched ${normalized.paymentReference} for another biller`);
      } else {
        this.logger.warn(`TopUpNet callback for unknown payment ${normalized.paymentReference}`);
      }
      return { accepted: false, reason: 'UNMATCHED', receiptId };
    }

    let receiptId;
    let outcome = normalized.outcome;
    let recovering = false;
    try {
      receiptId = await this.transactions.run((tx) => this.receipts.save(tx, {
        ...record, isCanonical: true, processingResult: 'Received',
      }));
    } catch (error) {
      if (error.code !== '23505') throw error;
      const existing = await this.transactions.run((tx) => this.receipts.findCanonicalByPayment(tx, ownedPayment.id));
      if (existing?.processingResult !== 'Received') {
        return this.#recordDuplicate(record, normalized.paymentReference);
      }
      const claimed = await this.transactions.run((tx) => this.receipts.claimReceived(tx, existing.id));
      if (!claimed) return this.#recordDuplicate(record, normalized.paymentReference);
      receiptId = existing.id;
      recovering = true;
      outcome = storedOutcome(existing.normalizedOutcome) ?? normalized.outcome;
    }

    if (!recovering) {
      const claimed = await this.transactions.run((tx) => this.receipts.claimReceived(tx, receiptId));
      if (!claimed) return this.#recordDuplicate(record, normalized.paymentReference);
    }

    let result;
    try {
      result = await this.outcomes.applyOutcome({
        paymentReference: normalized.paymentReference,
        outcome,
        source: 'Callback',
        evidenceId: receiptId,
      });
    } catch (error) {
      await this.#releaseClaim(receiptId);
      this.logger.error(`Could not apply TopUpNet callback for ${normalized.paymentReference}: ${error.message}`);
      throw error;
    }

    const alreadyApplied = recovering && result.ignoredReason === 'PAYMENT_ALREADY_FINAL'
      && FINAL_STATUS[outcome.type] === result.status;
    const processingResult = result.applied || alreadyApplied ? 'Processed' : 'Ignored';
    try {
      await this.transactions.run((tx) => this.receipts.markProcessed(tx, receiptId, processingResult, new Date()));
    } catch (error) {
      await this.#releaseClaim(receiptId);
      throw error;
    }

    if (!result.applied) {
      const message = processingResult === 'Processed'
        ? `TopUpNet receipt ${receiptId} already matched the final payment ${normalized.paymentReference}`
        : `Ignored TopUpNet callback for ${normalized.paymentReference}: ${result.ignoredReason}`;
      this.logger.warn(message);
    }
    return { accepted: true, processed: result.applied, status: result.status, receiptId };
  }

  async #releaseClaim(receiptId) {
    try {
      await this.transactions.run((tx) => this.receipts.releaseClaim(tx, receiptId));
    } catch {
      // Keep the original failure visible; support can still inspect the claimed receipt.
    }
  }

  async #recordDuplicate(record, paymentReference) {
    const processedAt = new Date();
    const receiptId = await this.transactions.run((tx) => this.receipts.save(tx, {
      ...record, isCanonical: false, processingResult: 'Duplicate', processedAt,
    }));
    this.logger.warn(`Ignored repeated TopUpNet callback for ${paymentReference}`);
    return { accepted: true, processed: false, status: 'Duplicate', receiptId };
  }
}
