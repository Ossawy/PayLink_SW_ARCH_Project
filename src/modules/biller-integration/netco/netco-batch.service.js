import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { appendFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Dependencies } from '@nestjs/common';
import { OUTCOME_SOURCE, OUTCOME_TYPE } from '../../../shared/contracts/data-shapes.js';
import { CATALOG_PORT, PAYMENT_OUTCOME_PORT, PAYMENT_QUERY_PORT } from '../../../shared/contracts/ports.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { formatNetCoBatchCsv, parseNetCoResultCsv } from './netco-csv.js';
import { NETCO_ADAPTER_CODE, NetCoAdapter } from './netco.adapter.js';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MISMATCH_LOG_FILE = 'netco-mismatches.jsonl';

/**
 * Exports daily NetCo payment CSV files and applies next-morning result CSV files
 * through PaymentOutcomePort.applyOutcome after verifying NetCo biller ownership
 * and exact bill amount equality.
 */
@Dependencies(NetCoAdapter, PAYMENT_OUTCOME_PORT, PAYMENT_QUERY_PORT, CATALOG_PORT)
export class NetCoBatchService {
  constructor(adapter, paymentOutcomes, paymentQueries, catalog) {
    this.adapter = adapter;
    this.paymentOutcomes = paymentOutcomes;
    this.paymentQueries = paymentQueries;
    this.catalog = catalog;
  }

  async exportDailyBatch(dateString) {
    if (typeof dateString !== 'string' || !DATE_PATTERN.test(dateString)) {
      throw new DomainError(ERROR_KINDS.INVALID, 'INVALID_BATCH_DATE', 'Batch date must use YYYY-MM-DD format.');
    }

    const dir = resolve(this.adapter.batchDir);
    await mkdir(dir, { recursive: true });
    const fileName = `netco-payments-${dateString}.csv`;
    const filePath = join(dir, fileName);

    if (existsSync(filePath)) {
      const csv = await readFile(filePath, 'utf8');
      const dataLines = csv.split(/\r?\n/).filter((line) => line.trim() !== '').slice(1);
      return { fileName, filePath, count: dataLines.length, csv, alreadyExisted: true };
    }

    const payments = this.adapter.getQueuedPayments();
    const csv = formatNetCoBatchCsv(payments);
    const tempPath = join(dir, `.${fileName}.${process.pid}.${randomUUID()}.tmp`);
    await writeFile(tempPath, csv, 'utf8');
    await rename(tempPath, filePath);
    await this.adapter.clearQueuedPayments(payments.map((item) => item.paymentReference));
    return { fileName, filePath, count: payments.length, csv, alreadyExisted: false };
  }

  async processResultFile(filePath, { now = new Date() } = {}) {
    const csvText = await readFile(filePath, 'utf8');
    return this.processResultCsv(csvText, { sourceReference: filePath, now });
  }

  async processResultCsv(csvText, { sourceReference = 'netco-result.csv', now = new Date() } = {}) {
    const rows = parseNetCoResultCsv(csvText);
    let applied = 0;
    const mismatches = [];

    for (const row of rows) {
      const mismatch = await this.#verifyRowOwnershipAndAmount(row, sourceReference, now);
      if (mismatch) {
        mismatches.push(mismatch);
        continue;
      }

      const outcome = row.outcome === 'Paid'
        ? {
          type: OUTCOME_TYPE.CONFIRMED,
          billerReference: row.billerReference ?? undefined,
          occurredAt: now,
        }
        : {
          type: OUTCOME_TYPE.REFUSED,
          billerReference: row.billerReference ?? undefined,
          providerErrorCode: row.reasonCode ?? 'NETCO_REFUSED',
          reasonCode: 'BILLER_REFUSED',
          customerMessage: row.reasonMessage ?? 'NetCo refused this internet bill payment.',
          occurredAt: now,
        };

      await this.adapter.recordSettledOutcome(row.paymentReference, outcome);
      const result = await this.paymentOutcomes.applyOutcome({
        paymentReference: row.paymentReference,
        outcome,
        source: OUTCOME_SOURCE.SETTLEMENT,
        evidenceId: `${sourceReference}:${row.billerReference ?? row.paymentReference}`,
      });
      if (result?.applied) applied += 1;
    }

    if (mismatches.length > 0) {
      await this.#recordMismatches(mismatches);
    }

    return { total: rows.length, applied, mismatches };
  }

  async #verifyRowOwnershipAndAmount(row, sourceReference, now) {
    const payment = await this.paymentQueries.getByReference(row.paymentReference);
    if (!payment) {
      return {
        reason: 'PAYMENT_NOT_FOUND',
        paymentReference: row.paymentReference,
        sourceReference,
        reportedBillAmount: row.billAmount.toString(),
        recordedAt: now.toISOString(),
      };
    }

    const biller = await this.catalog.getBiller(payment.billerId).catch(() => null);

    if (!biller || biller.adapterCode !== NETCO_ADAPTER_CODE) {
      return {
        reason: 'BILLER_MISMATCH',
        paymentReference: row.paymentReference,
        billerId: payment.billerId,
        actualAdapterCode: biller?.adapterCode ?? null,
        sourceReference,
        recordedAt: now.toISOString(),
      };
    }

    if (payment.billAmount.compare(row.billAmount) !== 0) {
      return {
        reason: 'AMOUNT_MISMATCH',
        paymentReference: row.paymentReference,
        expectedBillAmount: payment.billAmount.toString(),
        reportedBillAmount: row.billAmount.toString(),
        sourceReference,
        recordedAt: now.toISOString(),
      };
    }

    return null;
  }

  async #recordMismatches(mismatches) {
    const dir = resolve(this.adapter.batchDir);
    await mkdir(dir, { recursive: true });
    const lines = mismatches.map((entry) => JSON.stringify(entry)).join('\n');
    await appendFile(join(dir, MISMATCH_LOG_FILE), `${lines}\n`, 'utf8');
  }
}
