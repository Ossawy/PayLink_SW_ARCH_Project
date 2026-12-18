import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Dependencies } from '@nestjs/common';
import { OUTCOME_SOURCE, OUTCOME_TYPE } from '../../../shared/contracts/data-shapes.js';
import { PAYMENT_OUTCOME_PORT } from '../../../shared/contracts/ports.js';
import { formatNetCoBatchCsv, parseNetCoResultCsv } from './netco-csv.js';
import { NetCoAdapter } from './netco.adapter.js';

/**
 * Exports daily NetCo payment CSV files and applies next-morning result CSV files
 * through PaymentOutcomePort.applyOutcome.
 */
@Dependencies(NetCoAdapter, PAYMENT_OUTCOME_PORT)
export class NetCoBatchService {
  constructor(adapter, paymentOutcomes) {
    this.adapter = adapter;
    this.paymentOutcomes = paymentOutcomes;
  }

  async exportDailyBatch(dateString) {
    const payments = this.adapter.getQueuedPayments();
    const csv = formatNetCoBatchCsv(payments);
    const dir = resolve(this.adapter.batchDir);
    await mkdir(dir, { recursive: true });
    const fileName = `netco-payments-${dateString}.csv`;
    const filePath = join(dir, fileName);
    await writeFile(filePath, csv, 'utf8');
    this.adapter.clearQueuedPayments(payments.map((item) => item.paymentReference));
    return { fileName, filePath, count: payments.length, csv };
  }

  async processResultFile(filePath, { now = new Date() } = {}) {
    const csvText = await readFile(filePath, 'utf8');
    return this.processResultCsv(csvText, { sourceReference: filePath, now });
  }

  async processResultCsv(csvText, { sourceReference = 'netco-result.csv', now = new Date() } = {}) {
    const rows = parseNetCoResultCsv(csvText);
    let applied = 0;

    for (const row of rows) {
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

      this.adapter.recordSettledOutcome(row.paymentReference, outcome);
      const result = await this.paymentOutcomes.applyOutcome({
        paymentReference: row.paymentReference,
        outcome,
        source: OUTCOME_SOURCE.SETTLEMENT,
        evidenceId: `${sourceReference}:${row.billerReference ?? row.paymentReference}`,
      });
      if (result?.applied) applied += 1;
    }

    return { total: rows.length, applied };
  }
}
