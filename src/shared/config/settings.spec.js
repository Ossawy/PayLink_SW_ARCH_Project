import { describe, expect, test } from '@jest/globals';
import { SETTINGS_DEFAULTS, loadSettings } from './settings.js';

const base = {
  DB_HOST: 'localhost', DB_NAME: 'paylink', DB_USER: 'paylink', DB_PASSWORD: 'local-password',
};

const productionSecrets = {
  ELECTROCO_SIGNING_KEY: 'electroco-signing-key-for-production-1',
  TOPUPNET_CALLBACK_SECRET: 'topupnet-callback-secret-for-production',
};

describe('loadSettings', () => {
  test('uses safe local defaults for optional settings', () => {
    const settings = loadSettings(base);
    expect(settings).toMatchObject({
      nodeEnv: 'development',
      port: 3000,
      database: { host: 'localhost', port: 5432, name: 'paylink' },
      broker: { url: 'amqp://guest:guest@localhost:5672' },
      billers: {
        timeoutMs: 10000,
        electroco: { url: 'http://localhost:4001', timeoutMs: 10000, version: undefined },
        aquaco: { url: 'http://localhost:4002' },
        topupnet: { url: 'http://localhost:4003' },
      },
      payments: { requeryDelaysInMinutes: [1, 5, 15], resultDeadlineMs: 120000, jobsIntervalMs: 5000 },
      notifications: { retryDelaysInSeconds: [60, 300, 900] },
    });
  });

  test('reads the ElectroCo version override when provided', () => {
    expect(loadSettings({ ...base, ELECTROCO_VERSION: 'v2' }).billers.electroco.version).toBe('v2');
  });

  test('stops with a clear message when a required setting is missing', () => {
    expect(() => loadSettings({ DB_HOST: 'localhost' })).toThrow(/DB_NAME/);
  });

  test('rejects invalid ports, URLs and retry lists', () => {
    expect(() => loadSettings({ ...base, DB_PORT: 'abc' })).toThrow(/DB_PORT/);
    expect(() => loadSettings({ ...base, ELECTROCO_URL: 'ftp://biller' })).toThrow(/ELECTROCO_URL/);
    expect(() => loadSettings({ ...base, NOTIFICATION_RETRY_DELAYS_SECONDS: '60,none' }))
      .toThrow(/NOTIFICATION_RETRY_DELAYS_SECONDS/);
  });

  test('requires real secrets in production', () => {
    expect(() => loadSettings({ ...base, NODE_ENV: 'production' })).toThrow(/ELECTROCO_SIGNING_KEY/);
    expect(() => loadSettings({ ...base, NODE_ENV: 'production', ELECTROCO_SIGNING_KEY: 'short' }))
      .toThrow(/at least 32 bytes/);
  });
});

describe('production biller signing secrets', () => {
  const production = { ...base, NODE_ENV: 'production', ...productionSecrets };
  const secretNames = Object.keys(productionSecrets);

  test.each(secretNames)('%s rejects a missing value', (name) => {
    expect(() => loadSettings({ ...production, [name]: undefined })).toThrow(new RegExp(name));
  });

  test.each(secretNames)('%s rejects an empty value', (name) => {
    expect(() => loadSettings({ ...production, [name]: '' })).toThrow(new RegExp(name));
  });

  test.each(secretNames)('%s rejects a whitespace-only value', (name) => {
    expect(() => loadSettings({ ...production, [name]: '   ' })).toThrow(new RegExp(name));
  });

  test.each(secretNames)('%s rejects the development default', (name) => {
    expect(() => loadSettings({ ...production, [name]: SETTINGS_DEFAULTS[name] })).toThrow(new RegExp(name));
  });

  test.each(secretNames)('%s rejects a value shorter than 32 bytes', (name) => {
    expect(() => loadSettings({ ...production, [name]: 'short-secret' })).toThrow(/at least 32 bytes/);
  });

  test.each(secretNames)('%s accepts a valid production value', (name) => {
    expect(() => loadSettings(production)).not.toThrow();
    expect(loadSettings(production).billers[name === 'ELECTROCO_SIGNING_KEY' ? 'electroco' : 'topupnet'])
      .toMatchObject(name === 'ELECTROCO_SIGNING_KEY'
        ? { signingKey: productionSecrets[name] }
        : { callbackSecret: productionSecrets[name] });
  });
});
