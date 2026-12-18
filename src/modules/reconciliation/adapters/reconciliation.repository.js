import { Money } from '../../../shared/money/money.js';

function formatDateValue(value) {
  if (typeof value === 'string') return value.slice(0, 10);
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value);
}

function mapReport(row) {
  return {
    id: row.id,
    billerId: row.billerId,
    reportDate: formatDateValue(row.reportDate),
    generatedAt: row.generatedAt,
    ...(row.totalResults === undefined ? {} : {
      totalResults: row.totalResults,
      matchedCount: row.matchedCount,
      discrepancyCount: row.discrepancyCount,
    }),
  };
}

function mapResult(row) {
  return {
    id: row.id,
    reportId: row.reportId,
    paymentId: row.paymentId,
    settlementRecordId: row.settlementRecordId,
    resultType: row.resultType,
    description: row.description,
    reviewedAt: row.reviewedAt,
  };
}

/**
 * Sole writer for settlement_records, reconciliation_reports and reconciliation_results (ADR-003).
 * Never queries payment tables directly; all SQL is parameterized and runs on the caller's tx.
 */
export class ReconciliationRepository {
  async importSettlementRecords(tx, { billerId, settlementDate, sourceReference, records, importedAt }) {
    let insertedCount = 0;
    let skippedCount = 0;

    for (const record of records) {
      const { rowCount } = await tx.query(`
        INSERT INTO settlement_records (
          biller_id, external_reference, amount, outcome, settlement_date, source_reference, imported_at
        )
        VALUES ($1, $2, $3, $4, $5::date, $6, $7)
        ON CONFLICT (biller_id, settlement_date, external_reference) DO NOTHING
      `, [
        billerId,
        record.externalReference,
        record.amount.toString(),
        record.outcome,
        settlementDate,
        sourceReference ?? null,
        importedAt,
      ]);
      if (rowCount > 0) insertedCount += 1;
      else skippedCount += 1;
    }

    return { insertedCount, skippedCount };
  }

  async findSettlementRecords(tx, billerId, settlementDate) {
    const { rows } = await tx.query(`
      SELECT id, biller_id AS "billerId", external_reference AS "externalReference",
        amount::text AS amount, outcome, settlement_date::text AS "settlementDate",
        source_reference AS "sourceReference", imported_at AS "importedAt"
      FROM settlement_records
      WHERE biller_id = $1 AND settlement_date = $2::date
      ORDER BY external_reference, id
    `, [billerId, settlementDate]);

    return rows.map((row) => ({
      ...row,
      amount: new Money(row.amount),
      settlementDate: formatDateValue(row.settlementDate),
    }));
  }

  async findReportByBillerAndDate(tx, billerId, reportDate) {
    const { rows: [report] } = await tx.query(`
      SELECT id, biller_id AS "billerId", report_date::text AS "reportDate", generated_at AS "generatedAt"
      FROM reconciliation_reports
      WHERE biller_id = $1 AND report_date = $2::date
    `, [billerId, reportDate]);
    if (!report) return null;
    const results = await this.#findResultsByReportId(tx, report.id);
    return { ...mapReport(report), results };
  }

  async createReport(tx, { billerId, reportDate, generatedAt }) {
    const { rows: [report] } = await tx.query(`
      INSERT INTO reconciliation_reports (biller_id, report_date, generated_at)
      VALUES ($1, $2::date, $3)
      ON CONFLICT (biller_id, report_date) DO NOTHING
      RETURNING id, biller_id AS "billerId", report_date::text AS "reportDate", generated_at AS "generatedAt"
    `, [billerId, reportDate, generatedAt]);
    return report ? mapReport(report) : null;
  }

  async saveResults(tx, reportId, results) {
    const saved = [];
    for (const item of results) {
      const { rows: [row] } = await tx.query(`
        INSERT INTO reconciliation_results (
          report_id, payment_id, settlement_record_id, result_type, description
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, report_id AS "reportId", payment_id AS "paymentId",
          settlement_record_id AS "settlementRecordId", result_type AS "resultType",
          description, reviewed_at AS "reviewedAt"
      `, [reportId, item.paymentId, item.settlementRecordId, item.resultType, item.description]);
      saved.push(mapResult(row));
    }
    return saved;
  }

  async listReports(tx, { billerId = null, reportDate = null, limit = 50 } = {}) {
    const { rows } = await tx.query(`
      SELECT r.id, r.biller_id AS "billerId", r.report_date::text AS "reportDate", r.generated_at AS "generatedAt",
        COUNT(res.id)::int AS "totalResults",
        COUNT(res.id) FILTER (WHERE res.result_type = 'Matched')::int AS "matchedCount",
        COUNT(res.id) FILTER (WHERE res.result_type <> 'Matched')::int AS "discrepancyCount"
      FROM reconciliation_reports AS r
      LEFT JOIN reconciliation_results AS res ON res.report_id = r.id
      WHERE ($1::uuid IS NULL OR r.biller_id = $1)
        AND ($2::date IS NULL OR r.report_date = $2::date)
      GROUP BY r.id
      ORDER BY r.report_date DESC, r.generated_at DESC, r.id DESC
      LIMIT $3
    `, [billerId, reportDate, limit]);
    return rows.map(mapReport);
  }

  async findReportById(tx, reportId) {
    const { rows: [report] } = await tx.query(`
      SELECT id, biller_id AS "billerId", report_date::text AS "reportDate", generated_at AS "generatedAt"
      FROM reconciliation_reports
      WHERE id = $1
    `, [reportId]);
    if (!report) return null;
    const results = await this.#findResultsByReportId(tx, report.id);
    return { ...mapReport(report), results };
  }

  async #findResultsByReportId(tx, reportId) {
    const { rows } = await tx.query(`
      SELECT id, report_id AS "reportId", payment_id AS "paymentId",
        settlement_record_id AS "settlementRecordId", result_type AS "resultType",
        description, reviewed_at AS "reviewedAt"
      FROM reconciliation_results
      WHERE report_id = $1
      ORDER BY result_type, id
    `, [reportId]);
    return rows.map(mapResult);
  }
}
