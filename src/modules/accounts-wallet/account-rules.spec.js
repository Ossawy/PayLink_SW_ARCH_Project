import 'reflect-metadata';
import { expect, test } from '@jest/globals';
import { parseRegistration } from './account-input.js';
import { AccountsService } from './accounts.service.js';
import { isPaymentBlocked } from './domain/account-block.js';

const registration = { identifier: 'customer@example.test', password: 'fixture password phrase', email: 'customer@example.test' };

test('accepts valid registration and rejects privileged or invalid input', () => {
  expect(parseRegistration(registration)).toMatchObject(registration);
  expect(() => parseRegistration({ ...registration, role: 'Administrator' })).toThrow('unexpected fields');
  expect(() => parseRegistration({ ...registration, email: 'invalid' })).toThrow('Invalid email');
});

test('reports a duplicate when PostgreSQL returns no new account', async () => {
  const transactions = { run: (work) => work({ query: async () => ({ rows: [] }) }) };
  const accounts = new AccountsService(null, transactions, null, null);
  await expect(accounts.register(registration)).rejects.toMatchObject({ status: 409 });
});

const now = new Date('2026-12-16T12:00:00Z');
test.each([
  [false, null, false],
  [true, null, true],
  [false, new Date('2026-12-16T12:01:00Z'), true],
  [false, now, false],
  [true, new Date('2026-12-16T11:59:00Z'), true],
])('manual block %s and temporary expiry %s give effective block %s', (manualBlocked, blockedUntil, blocked) => {
  expect(isPaymentBlocked({ manualBlocked, blockedUntil }, now)).toBe(blocked);
});
