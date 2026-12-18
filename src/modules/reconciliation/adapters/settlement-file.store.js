import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Dependencies } from '@nestjs/common';
import { RECONCILIATION_SETTINGS, loadReconciliationSettings } from '../domain/cairo-schedule.js';

/** Reads biller settlement CSV files (<billerCode>-<YYYY-MM-DD>.csv) from a configured folder. */
@Dependencies(RECONCILIATION_SETTINGS)
export class SettlementFileStore {
  constructor(settings = loadReconciliationSettings()) {
    this.baseDir = resolve(settings.settlementsDir);
  }

  async readForBillerDate(billerCode, settlementDate) {
    const safeCode = String(billerCode).toLowerCase().replaceAll(/[^a-z0-9_-]/g, '');
    const fileName = `${safeCode}-${settlementDate}.csv`;
    const fullPath = join(this.baseDir, fileName);
    try {
      const content = await readFile(fullPath, 'utf8');
      return { content, sourceReference: fileName };
    } catch (error) {
      if (error?.code === 'ENOENT') return null;
      throw error;
    }
  }
}
