import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { OUTCOME_TYPE } from '../../../shared/contracts/data-shapes.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { Money } from '../../../shared/money/money.js';

export const NETCO_ADAPTER_CODE = 'NETCO';

const ZERO = new Money('0');
const PENDING_QUEUE_FILE = 'pending-payments.json';
const SETTLED_OUTCOMES_FILE = 'settled-outcomes.json';

async function writeJsonAtomic(dir, fileName, data) {
  const targetDir = resolve(dir);
  await mkdir(targetDir, { recursive: true });
  const targetPath = join(targetDir, fileName);
  const tempPath = join(targetDir, `.${fileName}.${process.pid}.${randomUUID()}.tmp`);
  await writeFile(tempPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  await rename(tempPath, targetPath);
}

/**
 * NetCo daily CSV batch adapter (FR-15 optional).
 * - No live inquiry: validates the account reference and customer-chosen amount locally.
 * - submitPayment durably persists the queued payment under batchDir and returns Accepted.
 * - queryStatus returns the settled outcome once the next-morning result CSV is processed.
 */
export class NetCoAdapter {
  code = NETCO_ADAPTER_CODE;

  constructor({ batchDir = process.env.NETCO_BATCH_DIR ?? 'mocks/netco/batches' } = {}) {
    this.batchDir = batchDir;
    this.queuedPayments = new Map();
    this.settledOutcomes = new Map();
    this.#loadPersistedState();
  }

  #loadPersistedState() {
    const dir = resolve(this.batchDir);
    const queuePath = join(dir, PENDING_QUEUE_FILE);
    if (existsSync(queuePath)) {
      const items = JSON.parse(readFileSync(queuePath, 'utf8'));
      for (const item of items) {
        this.queuedPayments.set(item.paymentReference, {
          paymentReference: item.paymentReference,
          accountReference: item.accountReference,
          billAmount: new Money(item.billAmount),
        });
      }
    }

    const settledPath = join(dir, SETTLED_OUTCOMES_FILE);
    if (existsSync(settledPath)) {
      const entries = JSON.parse(readFileSync(settledPath, 'utf8'));
      for (const [ref, outcome] of Object.entries(entries)) {
        this.settledOutcomes.set(ref, {
          ...outcome,
          occurredAt: outcome.occurredAt ? new Date(outcome.occurredAt) : new Date(),
        });
      }
    }
  }

  async #persistQueue() {
    const serialized = [...this.queuedPayments.values()].map((item) => ({
      paymentReference: item.paymentReference,
      accountReference: item.accountReference,
      billAmount: item.billAmount.toString(),
    }));
    await writeJsonAtomic(this.batchDir, PENDING_QUEUE_FILE, serialized);
  }

  async #persistSettledOutcomes() {
    const serialized = Object.fromEntries(
      [...this.settledOutcomes.entries()].map(([ref, outcome]) => [
        ref,
        {
          ...outcome,
          occurredAt: outcome.occurredAt instanceof Date
            ? outcome.occurredAt.toISOString()
            : outcome.occurredAt,
        },
      ]),
    );
    await writeJsonAtomic(this.batchDir, SETTLED_OUTCOMES_FILE, serialized);
  }

  async inquire({ inputs, amount }) {
    const accountReference = (inputs?.accountNumber ?? inputs?.subscriberNumber ?? '').trim();
    if (!accountReference) {
      throw new DomainError(ERROR_KINDS.INVALID, 'MISSING_ACCOUNT_REFERENCE', 'An internet accountNumber is required.');
    }
    if (!(amount instanceof Money) || amount.compare(ZERO) <= 0) {
      throw new DomainError(ERROR_KINDS.INVALID, 'INVALID_AMOUNT', 'NetCo payments require a positive bill amount.');
    }
    return { accountReference, billAmount: amount };
  }

  async submitPayment({ paymentReference, accountReference, billAmount }) {
    if (!this.queuedPayments.has(paymentReference)) {
      this.queuedPayments.set(paymentReference, { paymentReference, accountReference, billAmount });
      await this.#persistQueue();
    }
    return {
      type: OUTCOME_TYPE.ACCEPTED,
      billerReference: `NETCO-BATCH-${paymentReference}`,
      occurredAt: new Date(),
    };
  }

  async queryStatus({ paymentReference }) {
    const settled = this.settledOutcomes.get(paymentReference);
    if (settled) return settled;
    return { type: OUTCOME_TYPE.INDETERMINATE, occurredAt: new Date() };
  }

  getQueuedPayments() {
    return [...this.queuedPayments.values()];
  }

  async clearQueuedPayments(references) {
    let changed = false;
    for (const ref of references) {
      if (this.queuedPayments.delete(ref)) changed = true;
    }
    if (changed) {
      await this.#persistQueue();
    }
  }

  async recordSettledOutcome(paymentReference, outcome) {
    this.settledOutcomes.set(paymentReference, outcome);
    await this.#persistSettledOutcomes();
  }
}
