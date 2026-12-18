import { Dependencies, Logger } from '@nestjs/common';
import { createEvent, EVENT_TYPE } from '../../../shared/contracts/events.js';
import {
  AUDIT_PORT, CATALOG_PORT, EVENT_PUBLISHER, PAYMENT_OUTCOME_PORT, PAYMENT_QUERY_PORT,
} from '../../../shared/contracts/ports.js';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { ReconciliationRepository } from '../adapters/reconciliation.repository.js';
import { SettlementFileStore } from '../adapters/settlement-file.store.js';
import { isValidDateString } from '../domain/cairo-schedule.js';
import { reconcileDay } from '../domain/reconcile-day.js';
import { parseSettlementCsv } from '../domain/settlement-parser.js';

/**
 * Coordinates settlement file import, comparison via PaymentQueryPort,
 * Unknown-payment resolution via PaymentOutcomePort, and report storage.
 */
@Dependencies(
  CATALOG_PORT,
  PAYMENT_QUERY_PORT,
  PAYMENT_OUTCOME_PORT,
  AUDIT_PORT,
  TransactionRunner,
  ReconciliationRepository,
  SettlementFileStore,
  EVENT_PUBLISHER,
)
export class ReconciliationService {
  logger = new Logger('ReconciliationService');

  constructor(catalog, paymentQuery, paymentOutcomes, audit, transactions, repository, fileStore, events = null) {
    this.catalog = catalog;
    this.paymentQuery = paymentQuery;
    this.paymentOutcomes = paymentOutcomes;
    this.audit = audit;
    this.transactions = transactions;
    this.repository = repository;
    this.fileStore = fileStore;
    this.events = events;
  }

  async importSettlementFile({ billerId, settlementDate, settlementCsv, sourceReference, now = new Date() }) {
    this.#assertDate(settlementDate);
    await this.catalog.getBiller(billerId);
    const records = parseSettlementCsv(settlementCsv);

    return this.transactions.run((tx) => this.repository.importSettlementRecords(tx, {
      billerId,
      settlementDate,
      sourceReference: sourceReference ?? 'manual-upload',
      records,
      importedAt: now,
    }));
  }

  async runForBiller({
    billerId,
    settlementDate,
    settlementCsv = null,
    sourceReference = null,
    isFinalSettlement = true,
    publishOutcomesAsEvents = false,
    actor = null,
    now = new Date(),
  }) {
    this.#assertDate(settlementDate);
    const biller = await this.catalog.getBiller(billerId);

    let csvToImport = settlementCsv;
    let resolvedSource = sourceReference;
    if (csvToImport === null || csvToImport === undefined) {
      const stored = await this.fileStore.readForBillerDate(biller.code, settlementDate);
      if (stored) {
        csvToImport = stored.content;
        resolvedSource ??= stored.sourceReference;
      }
    }

    const hasInputCsv = typeof csvToImport === 'string';
    if (hasInputCsv) {
      const parsed = parseSettlementCsv(csvToImport);
      await this.transactions.run((tx) => this.repository.importSettlementRecords(tx, {
        billerId,
        settlementDate,
        sourceReference: resolvedSource ?? `${biller.code.toLowerCase()}-${settlementDate}.csv`,
        records: parsed,
        importedAt: now,
      }));
    }

    if (isFinalSettlement) {
      const existing = await this.transactions.run(
        (tx) => this.repository.findReportByBillerAndDate(tx, billerId, settlementDate),
      );
      if (existing) return existing;
    }

    const settlementRecords = await this.transactions.run(
      (tx) => this.repository.findSettlementRecords(tx, billerId, settlementDate),
    );
    if (!hasInputCsv && (isFinalSettlement || settlementRecords.length === 0)) {
      throw new DomainError(
        ERROR_KINDS.NOT_FOUND,
        'SETTLEMENT_FILE_NOT_FOUND',
        `No settlement file found for ${biller.code} on ${settlementDate}.`,
      );
    }

    const payments = await this.paymentQuery.findForReconciliation(billerId, settlementDate);

    const plan = reconcileDay({
      payments,
      settlementRecords,
      isFinalSettlement,
      reportKey: `${biller.code.toLowerCase()}-${settlementDate}`,
      now,
    });

    // Apply authoritative outcomes for Unknown payments outside our own report transaction
    // unless running in broker mode where outcomes are published atomically via outbox events.
    if (!publishOutcomesAsEvents) {
      for (const action of plan.outcomeActions) {
        await this.paymentOutcomes.applyOutcome(action);
      }
    }

    // Interim runs return a non-persisted preview so they never block the final settlement run.
    if (!isFinalSettlement) {
      return {
        id: null,
        billerId,
        reportDate: settlementDate,
        isFinalSettlement: false,
        generatedAt: now,
        results: plan.results,
      };
    }

    return this.transactions.run(async (tx) => {
      const created = await this.repository.createReport(tx, {
        billerId,
        reportDate: settlementDate,
        generatedAt: now,
      });
      if (!created) {
        return this.repository.findReportByBillerAndDate(tx, billerId, settlementDate);
      }

      const savedResults = await this.repository.saveResults(tx, created.id, plan.results);
      if (publishOutcomesAsEvents && this.events) {
        for (const action of plan.outcomeActions) {
          await this.events.publish(tx, createEvent(EVENT_TYPE.RECONCILIATION_OUTCOME_FOUND, {
            paymentReference: action.paymentReference,
            outcome: {
              ...action.outcome,
              occurredAt: action.outcome.occurredAt instanceof Date
                ? action.outcome.occurredAt.toISOString()
                : action.outcome.occurredAt,
            },
            evidenceId: action.evidenceId,
          }));
        }
      }
      await this.audit.record(tx, {
        actorId: actor?.id ?? 'ReconciliationJob',
        actorType: actor?.role ?? 'System',
        action: 'ReconciliationCompleted',
        entityType: 'ReconciliationReport',
        entityReference: created.id,
        reason: `Reconciled ${biller.code} for ${settlementDate}`,
        details: {
          billerId,
          billerCode: biller.code,
          settlementDate,
          totalResults: savedResults.length,
          discrepancies: savedResults.filter((item) => item.resultType !== 'Matched').length,
        },
      });
      return { ...created, results: savedResults };
    });
  }

  async runNightly(settlementDate, now = new Date()) {
    this.#assertDate(settlementDate);
    if (typeof this.catalog.list !== 'function') return [];
    const billers = await this.catalog.list();
    const reports = [];
    for (const biller of billers) {
      try {
        const report = await this.runForBiller({
          billerId: biller.id,
          settlementDate,
          isFinalSettlement: true,
          now,
        });
        reports.push(report);
      } catch (error) {
        if (error?.code === 'SETTLEMENT_FILE_NOT_FOUND') {
          this.logger.warn(`Skipping nightly reconciliation for ${biller.code} (${settlementDate}): no settlement file found`);
          continue;
        }
        this.logger.error(`Nightly reconciliation failed for ${biller.code} (${settlementDate})`, error?.stack ?? String(error));
      }
    }
    return reports;
  }

  listReports(filters) {
    if (filters?.reportDate) this.#assertDate(filters.reportDate);
    return this.transactions.run((tx) => this.repository.listReports(tx, filters));
  }

  async getReport(reportId) {
    const report = await this.transactions.run((tx) => this.repository.findReportById(tx, reportId));
    if (!report) {
      throw new DomainError(ERROR_KINDS.NOT_FOUND, 'RECONCILIATION_REPORT_NOT_FOUND', 'Reconciliation report not found.');
    }
    return report;
  }

  #assertDate(value) {
    if (!isValidDateString(value)) {
      throw new DomainError(ERROR_KINDS.INVALID, 'INVALID_SETTLEMENT_DATE', 'settlementDate must be a valid YYYY-MM-DD date.');
    }
  }
}
