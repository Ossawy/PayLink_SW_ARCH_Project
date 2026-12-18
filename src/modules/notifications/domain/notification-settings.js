export const NOTIFICATION_SETTINGS = 'NotificationSettings';
export const CLAIM_LEASE_MS = 60_000;

const DEFAULT_DELAYS = '60,300,900';

function retryDelays(raw) {
  const values = String(raw ?? DEFAULT_DELAYS).split(',').map((part) => Number(part.trim()));
  if (values.length !== 3 || !values.every((value) => Number.isInteger(value) && value > 0)) {
    throw new Error('NOTIFICATION_RETRY_DELAYS_SECONDS must contain 3 positive whole numbers');
  }
  return values.map((seconds) => seconds * 1000);
}

function jobsIntervalMs(environment) {
  const raw = String(environment.NOTIFICATION_JOBS_SECONDS ?? environment.PAYMENT_JOBS_SECONDS ?? '5').trim();
  if (!/^\d+$/.test(raw) || Number(raw) <= 0) {
    throw new Error('NOTIFICATION_JOBS_SECONDS must be a positive whole number');
  }
  return Number(raw) * 1000;
}

/** Notification retry delays come from configuration; BR-11 always allows three retries. */
export function loadNotificationSettings(environment = process.env) {
  return Object.freeze({
    retryDelaysMs: Object.freeze(retryDelays(environment.NOTIFICATION_RETRY_DELAYS_SECONDS)),
    jobsIntervalMs: jobsIntervalMs(environment),
  });
}
