/**
 * All runtime settings in one place. Call loadSettings once at startup so a missing
 * or invalid value stops the process with a clear message before any work starts.
 * Secrets in .env.example are local development values only.
 */

const DEFAULTS = Object.freeze({
  NODE_ENV: 'development',
  PORT: '3000',
  DB_PORT: '5432',
  RABBITMQ_URL: 'amqp://guest:guest@localhost:5672',
  ELECTROCO_URL: 'http://localhost:4001',
  ELECTROCO_TIMEOUT_MS: '10000',
  ELECTROCO_SIGNING_KEY: 'local-electroco-signing-key',
  AQUACO_URL: 'http://localhost:4002',
  TOPUPNET_URL: 'http://localhost:4003',
  BILLER_TIMEOUT_MS: '10000',
  TOPUPNET_CALLBACK_SECRET: 'local-topupnet-callback-secret',
  PAYMENT_REQUERY_MINUTES: '1,5,15',
  PAYMENT_RESULT_DEADLINE_SECONDS: '120',
  PAYMENT_JOBS_SECONDS: '5',
  NOTIFICATION_RETRY_DELAYS_SECONDS: '60,300,900',
});

function setting(environment, name) {
  const value = environment[name] ?? DEFAULTS[name];
  return typeof value === 'string' ? value.trim() : value;
}

function requireSetting(environment, name) {
  const value = setting(environment, name);
  if (!value) throw new Error(`Missing required setting ${name}`);
  return value;
}

function positiveInteger(environment, name, { min = 1, max = Number.MAX_SAFE_INTEGER } = {}) {
  const raw = setting(environment, name);
  if (!/^\d+$/.test(String(raw))) {
    throw new Error(`${name} must be a whole number`);
  }
  const value = Number(raw);
  if (value < min || value > max) {
    throw new Error(`${name} must be between ${min} and ${max}`);
  }
  return value;
}

function positiveList(environment, name) {
  const raw = setting(environment, name);
  const parts = String(raw).split(',');
  if (!parts.every((part) => /^\d+$/.test(part.trim()) && Number(part) > 0)) {
    throw new Error(`${name} must be a comma-separated list of positive whole numbers`);
  }
  return parts.map(Number);
}

function retryDelayList(environment, name) {
  const values = positiveList(environment, name);
  if (values.length !== 3) {
    throw new Error(`${name} must contain exactly 3 positive whole numbers`);
  }
  return values;
}

function urlSetting(environment, name) {
  const value = setting(environment, name);
  try {
    const parsed = new URL(value);
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error();
  } catch {
    throw new Error(`${name} must be an http or https URL`);
  }
  return value;
}

function secretSetting(environment, name, production) {
  const value = setting(environment, name);
  if (production) {
    if (!value || value === DEFAULTS[name]) {
      throw new Error(`${name} must be set to a secret in production`);
    }
    if (Buffer.byteLength(value) < 32) {
      throw new Error(`${name} must contain at least 32 bytes`);
    }
    return value;
  }
  if (value && value !== DEFAULTS[name] && Buffer.byteLength(value) < 32) {
    throw new Error(`${name} must contain at least 32 bytes`);
  }
  return value;
}

/**
 * @param {NodeJS.ProcessEnv} [environment]
 * @returns {Readonly<object>} nested settings used by the API, worker and adapters.
 */
export function loadSettings(environment = process.env) {
  const nodeEnv = setting(environment, 'NODE_ENV');
  const production = nodeEnv === 'production';
  const database = {
    host: requireSetting(environment, 'DB_HOST'),
    port: positiveInteger(environment, 'DB_PORT', { max: 65535 }),
    name: requireSetting(environment, 'DB_NAME'),
    user: requireSetting(environment, 'DB_USER'),
    password: requireSetting(environment, 'DB_PASSWORD'),
  };

  return Object.freeze({
    nodeEnv,
    port: positiveInteger(environment, 'PORT', { max: 65535 }),
    database: Object.freeze(database),
    broker: Object.freeze({
      url: requireSetting(environment, 'RABBITMQ_URL'),
    }),
    billers: Object.freeze({
      timeoutMs: positiveInteger(environment, 'BILLER_TIMEOUT_MS'),
      electroco: Object.freeze({
        url: urlSetting(environment, 'ELECTROCO_URL'),
        timeoutMs: positiveInteger(environment, 'ELECTROCO_TIMEOUT_MS'),
        version: setting(environment, 'ELECTROCO_VERSION') || undefined,
        signingKey: secretSetting(environment, 'ELECTROCO_SIGNING_KEY', production),
      }),
      aquaco: Object.freeze({ url: urlSetting(environment, 'AQUACO_URL') }),
      topupnet: Object.freeze({
        url: urlSetting(environment, 'TOPUPNET_URL'),
        callbackSecret: secretSetting(environment, 'TOPUPNET_CALLBACK_SECRET', production),
      }),
    }),
    payments: Object.freeze({
      requeryDelaysInMinutes: Object.freeze(positiveList(environment, 'PAYMENT_REQUERY_MINUTES')),
      resultDeadlineMs: positiveInteger(environment, 'PAYMENT_RESULT_DEADLINE_SECONDS') * 1000,
      jobsIntervalMs: positiveInteger(environment, 'PAYMENT_JOBS_SECONDS') * 1000,
    }),
    notifications: Object.freeze({
      retryDelaysInSeconds: Object.freeze(retryDelayList(environment, 'NOTIFICATION_RETRY_DELAYS_SECONDS')),
    }),
  });
}

export { DEFAULTS as SETTINGS_DEFAULTS };
