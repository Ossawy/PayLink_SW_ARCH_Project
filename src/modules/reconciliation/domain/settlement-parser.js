import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { Money } from '../../../shared/money/money.js';

const ZERO = new Money('0');
const POSITIVE_AMOUNT = /^\d+(?:\.\d{1,2})?$/;
const MAX_REF_LENGTH = 150;
const EXPECTED_HEADER = 'externalreference,amount,outcome';
const OUTCOMES = Object.freeze({ paid: 'Paid', failed: 'Failed' });

function validationError(message, errors = [message]) {
  return new DomainError(ERROR_KINDS.INVALID, 'INVALID_SETTLEMENT_FILE', message, { errors });
}

function parseRow(line, lineNumber) {
  const columns = line.split(',').map((part) => part.trim());
  if (columns.length !== 3) {
    return { error: `Row ${lineNumber}: expected 3 columns (externalReference,amount,outcome).` };
  }

  const [externalReference, rawAmount, rawOutcome] = columns;
  if (!externalReference || externalReference.length > MAX_REF_LENGTH) {
    return { error: `Row ${lineNumber}: externalReference is required and must be at most ${MAX_REF_LENGTH} characters.` };
  }
  if (!POSITIVE_AMOUNT.test(rawAmount)) {
    return { error: `Row ${lineNumber}: amount "${rawAmount}" must be a positive decimal with up to 2 decimal places.` };
  }
  const amount = new Money(rawAmount);
  if (amount.compare(ZERO) <= 0) {
    return { error: `Row ${lineNumber}: amount must be greater than 0.00.` };
  }
  const outcome = OUTCOMES[rawOutcome.toLowerCase()];
  if (!outcome) {
    return { error: `Row ${lineNumber}: outcome "${rawOutcome}" must be Paid or Failed.` };
  }

  return { record: { externalReference, amount, outcome } };
}

/**
 * Parses a biller settlement CSV file into validated records with exact Money amounts.
 * Identical duplicate rows within a file are deduplicated; conflicting duplicates are rejected.
 *
 * @param {string} csvText
 * @returns {Array<{ externalReference: string, amount: Money, outcome: 'Paid'|'Failed' }>}
 */
export function parseSettlementCsv(csvText) {
  if (typeof csvText !== 'string' || !csvText.trim()) {
    throw validationError('Settlement file content is empty.');
  }

  const rawLines = csvText.replaceAll('\r\n', '\n').split('\n');
  const firstNonEmptyIndex = rawLines.findIndex((line) => line.trim().length > 0);
  const header = rawLines[firstNonEmptyIndex].split(',').map((part) => part.trim().toLowerCase()).join(',');
  if (header !== EXPECTED_HEADER) {
    throw validationError('Settlement CSV header must be: externalReference,amount,outcome');
  }

  const errors = [];
  const byReference = new Map();

  for (let i = firstNonEmptyIndex + 1; i < rawLines.length; i += 1) {
    const line = rawLines[i].trim();
    if (!line) continue;
    const lineNumber = i + 1;
    const { record, error } = parseRow(line, lineNumber);
    if (error) {
      errors.push(error);
      continue;
    }

    const existing = byReference.get(record.externalReference);
    if (existing) {
      const same = existing.amount.compare(record.amount) === 0 && existing.outcome === record.outcome;
      if (!same) {
        errors.push(`Row ${lineNumber}: conflicting duplicate entry for reference "${record.externalReference}".`);
      }
      continue;
    }
    byReference.set(record.externalReference, record);
  }

  if (errors.length > 0) {
    throw validationError(errors.join('; '), errors);
  }

  return [...byReference.values()];
}
