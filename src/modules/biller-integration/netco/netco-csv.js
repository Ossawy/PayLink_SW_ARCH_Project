import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { Money } from '../../../shared/money/money.js';

const ZERO = new Money('0');
const POSITIVE_AMOUNT = /^\d+(?:\.\d{1,2})?$/;
const BATCH_HEADER = 'paymentReference,accountReference,billAmount';
const RESULT_HEADER = 'paymentreference,billerreference,billamount,outcome,reasoncode,reasonmessage';
const OUTCOMES = Object.freeze({ paid: 'Paid', failed: 'Failed' });

function invalidResultFile(message, errors = [message]) {
  return new DomainError(ERROR_KINDS.INVALID, 'INVALID_NETCO_RESULT_FILE', message, { errors });
}

/**
 * Formats queued NetCo payments into a daily batch CSV with exact decimal amounts.
 * Duplicate paymentReference entries are deduplicated.
 */
export function formatNetCoBatchCsv(payments) {
  const seen = new Set();
  const lines = [BATCH_HEADER];

  for (const payment of payments) {
    if (seen.has(payment.paymentReference)) continue;
    seen.add(payment.paymentReference);
    const amount = payment.billAmount instanceof Money ? payment.billAmount : new Money(String(payment.billAmount));
    lines.push(`${payment.paymentReference},${payment.accountReference},${amount.toString()}`);
  }

  return `${lines.join('\n')}\n`;
}

/**
 * Parses NetCo's next-morning result CSV into validated records with exact Money amounts.
 */
export function parseNetCoResultCsv(csvText) {
  if (typeof csvText !== 'string' || !csvText.trim()) {
    throw invalidResultFile('NetCo result file is empty.');
  }

  const rawLines = csvText.replaceAll('\r\n', '\n').split('\n');
  const firstNonEmptyIndex = rawLines.findIndex((line) => line.trim().length > 0);
  const header = rawLines[firstNonEmptyIndex].split(',').map((part) => part.trim().toLowerCase()).join(',');
  if (header !== RESULT_HEADER) {
    throw invalidResultFile(
      'NetCo result CSV header must be: paymentReference,billerReference,billAmount,outcome,reasonCode,reasonMessage',
    );
  }

  const errors = [];
  const rows = [];
  const seen = new Set();

  for (let i = firstNonEmptyIndex + 1; i < rawLines.length; i += 1) {
    const line = rawLines[i].trim();
    if (!line) continue;
    const lineNumber = i + 1;
    const cols = line.split(',').map((part) => part.trim());
    if (cols.length !== 6) {
      errors.push(`Row ${lineNumber}: expected 6 columns.`);
      continue;
    }

    const [paymentReference, billerReference, rawAmount, rawOutcome, reasonCode, reasonMessage] = cols;
    if (!paymentReference) {
      errors.push(`Row ${lineNumber}: paymentReference is required.`);
      continue;
    }
    if (!POSITIVE_AMOUNT.test(rawAmount) || new Money(rawAmount).compare(ZERO) <= 0) {
      errors.push(`Row ${lineNumber}: billAmount "${rawAmount}" must be a positive decimal with up to 2 decimal places.`);
      continue;
    }
    const outcome = OUTCOMES[rawOutcome.toLowerCase()];
    if (!outcome) {
      errors.push(`Row ${lineNumber}: outcome "${rawOutcome}" must be Paid or Failed.`);
      continue;
    }
    if (seen.has(paymentReference)) continue;
    seen.add(paymentReference);

    rows.push({
      paymentReference,
      billerReference: billerReference || null,
      billAmount: new Money(rawAmount),
      outcome,
      reasonCode: reasonCode || null,
      reasonMessage: reasonMessage || null,
    });
  }

  if (errors.length > 0) {
    throw invalidResultFile(errors.join('; '), errors);
  }

  return rows;
}
