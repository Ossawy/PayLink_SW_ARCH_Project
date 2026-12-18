export const CAIRO_TIMEZONE = 'Africa/Cairo';
export const RECONCILIATION_SETTINGS = 'ReconciliationSettings';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const CAIRO_PARTS_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: CAIRO_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function cairoTimeParts(date = new Date()) {
  const parts = Object.fromEntries(
    CAIRO_PARTS_FORMATTER.formatToParts(date)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    hour: Number(parts.hour),
    minute: Number(parts.minute),
  };
}

export function cairoDateString(date = new Date()) {
  return cairoTimeParts(date).date;
}

export function previousCairoDate(date = new Date()) {
  const current = cairoDateString(date);
  const [year, month, day] = current.split('-').map(Number);
  const utcMidnight = new Date(Date.UTC(year, month - 1, day));
  utcMidnight.setUTCDate(utcMidnight.getUTCDate() - 1);
  return utcMidnight.toISOString().slice(0, 10);
}

/**
 * Returns the Cairo settlement date to reconcile (yesterday) when the nightly time
 * has been reached and today's Cairo run has not yet executed; otherwise null.
 */
export function isNightlyRunDue(date, { hour = 2, minute = 0, lastRunDate = null } = {}) {
  const parts = cairoTimeParts(date);
  if (lastRunDate === parts.date) return null;
  const reached = parts.hour > hour || (parts.hour === hour && parts.minute >= minute);
  return reached ? previousCairoDate(date) : null;
}

export function isValidDateString(value) {
  if (typeof value !== 'string') return false;
  const match = DATE_PATTERN.exec(value);
  if (!match) return false;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const check = new Date(Date.UTC(year, month - 1, day));
  return check.getUTCFullYear() === year
    && check.getUTCMonth() === month - 1
    && check.getUTCDate() === day;
}

export function loadReconciliationSettings(environment = process.env) {
  const enabled = (environment.RECONCILIATION_SCHEDULER_ENABLED ?? 'true').trim().toLowerCase() !== 'false';
  const hour = Number(environment.RECONCILIATION_HOUR_CAIRO ?? '2');
  const minute = Number(environment.RECONCILIATION_MINUTE_CAIRO ?? '0');
  const pollIntervalMs = Number(environment.RECONCILIATION_POLL_SECONDS ?? '60') * 1000;
  const settlementsDir = (environment.RECONCILIATION_SETTLEMENTS_DIR ?? 'mocks/settlements').trim();

  return Object.freeze({
    enabled,
    hour: Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : 2,
    minute: Number.isInteger(minute) && minute >= 0 && minute <= 59 ? minute : 0,
    pollIntervalMs: Number.isFinite(pollIntervalMs) && pollIntervalMs > 0 ? pollIntervalMs : 60_000,
    settlementsDir,
  });
}
