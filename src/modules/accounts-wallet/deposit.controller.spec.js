import 'reflect-metadata';
import { expect, test } from '@jest/globals';
import { DepositController } from './deposit.controller.js';
import { Role } from '../../shared/auth/tokens.js';

const customer = { id: '00000000-0000-4000-8000-000000000021', role: Role.Customer };
const agent = { id: '00000000-0000-4000-8000-000000000022', role: Role.Agent };
const deposits = new DepositController();

test.each([
  ['card data', { amount: '20.00', cardNumber: 'fixture' }],
  ['a non-boolean decline flag', { amount: '20.00', simulateDecline: 'false' }],
])('rejects a simulated card top-up containing %s', (_description, body) => {
  expect(() => deposits.card(customer, body)).toThrow(expect.objectContaining({ status: 400 }));
});

test.each([
  ['an invalid customer ID', { customerId: 'not-a-uuid', amount: '20.00' }],
  ['a zero amount', { customerId: customer.id, amount: '0.00' }],
])('rejects an agent cash deposit containing %s', (_description, body) => {
  expect(() => deposits.cash(agent, body)).toThrow(expect.objectContaining({ status: 400 }));
});
