import 'reflect-metadata';
import { beforeEach, expect, test } from '@jest/globals';
import {
  FakeAccountsPort, FakeBillerGateway, FakeCatalogPort, FakeEventPublisher, FakeFeesPort, FakeTransactionRunner, FakeWalletPort,
} from '../../shared/contracts/fakes.js';
import { Money } from '../../shared/money/money.js';
import { BillerGatewayFactory } from '../biller-integration/index.js';
import { PaymentDispatcher } from './application/payment-dispatcher.js';
import { PaymentOutcomeService } from './application/payment-outcome.service.js';

const reference = 'PL-1';
let payment;
let history;
let wallet;
let fees;
let events;
let notifications;
let gateway;
let outcomes;
let dispatcher;

const payments = {
  findByReference: async (tx, wanted) => (wanted === reference ? { billerId: 'biller-1' } : null),
  lock: async () => ({ ...payment }),
  billerRequest: async () => ({ billerId: 'biller-1', paymentReference: reference, accountReference: '12345678', billAmount: payment.billAmount }),
  saveStatus: async (tx, old, status) => {
    payment.status = status;
    history.push(status);
  },
  saveRetries: async (tx, paymentId, delays) => Object.assign(payment, { delays }),
  saveBillerReference: async (tx, old, billerReference) => Object.assign(payment, { billerReference }),
};

const apply = (type, details) => outcomes.applyOutcome({ paymentReference: reference, outcome: { type, ...details }, source: 'Callback' });
const balance = () => [wallet.available.toString(), wallet.held.toString()];

beforeEach(async () => {
  history = [];
  payment = {
    id: 'payment-1', reference, status: 'FundsHeld', customerId: 'customer-1', payerWalletId: 'wallet-1', agentId: 'agent-1',
    billAmount: new Money('350.00'), serviceFee: new Money('2.50'), totalAmount: new Money('352.50'), commissionAmount: new Money('1.00'),
  };
  wallet = new FakeWalletPort('1000.00');
  await wallet.hold({}, { paymentId: payment.id, amount: payment.totalAmount });
  fees = new FakeFeesPort();
  events = new FakeEventPublisher();
  gateway = Object.assign(new FakeBillerGateway(), { code: 'ELECTROCO' });
  const catalog = new FakeCatalogPort();
  const transactions = new FakeTransactionRunner();
  const accounts = new FakeAccountsPort([{ id: 'agent-1', role: 'Agent', walletId: 'wallet-2' }]);
  notifications = { events: [], async handlePaymentEvent(event) { this.events.push(event); } };
  outcomes = new PaymentOutcomeService(accounts, catalog, fees, wallet, events, payments, transactions, notifications);
  dispatcher = new PaymentDispatcher(catalog, new BillerGatewayFactory([gateway]), payments, outcomes, transactions);
});

test('success: takes the money, pays the agent, records the income and sends one event', async () => {
  await dispatcher.send(reference);

  expect(history).toEqual(['SentToBiller', 'Completed']);
  expect(balance()).toEqual(['647.50', '0.00']);
  expect(wallet.commission.toString()).toBe('1.00');
  expect(fees.records).toEqual([expect.objectContaining({ grossFeeIncome: payment.serviceFee, commissionLedgerEntryId: expect.any(String) })]);
  expect(events.events).toEqual([expect.objectContaining({
    type: 'payment.completed',
    payload: {
      paymentId: 'payment-1', reference, customerId: 'customer-1', billerName: 'ElectroCo',
      billAmount: '350.00', serviceFee: '2.50', totalAmount: '352.50',
    },
  })]);
  expect(notifications.events).toEqual([events.events[0]]);
});

test('the biller gets the bill without our fee', async () => {
  await dispatcher.send(reference);

  expect(gateway.submitted).toEqual([{ paymentReference: reference, accountReference: '12345678', billAmount: payment.billAmount }]);
});

test('refusal: returns the bill and the fee, and pays no commission', async () => {
  gateway.nextOutcome = { type: 'Refused', reasonCode: 'BILL_ALREADY_PAID', customerMessage: 'This bill is already paid.' };
  await dispatcher.send(reference);

  expect(history).toEqual(['SentToBiller', 'Failed', 'Refunded']);
  expect(balance()).toEqual(['1000.00', '0.00']);
  expect(wallet.commission.toString()).toBe('0.00');
  expect(events.events).toEqual([expect.objectContaining({
    type: 'payment.failed',
    payload: expect.objectContaining({ reasonCode: 'BILL_ALREADY_PAID', customerMessage: 'This bill is already paid.' }),
  })]);
});

test('timeout: becomes Unknown, keeps the money held and sends no event', async () => {
  gateway.nextOutcome = { type: 'Indeterminate' };
  await dispatcher.send(reference);

  expect(history).toEqual(['SentToBiller', 'Unknown']);
  expect(payment.delays).toEqual([1, 5, 15]);
  expect(balance()).toEqual(['647.50', '352.50']);
  expect(events.events).toEqual([]);
});

test('"accepted" is not success: the payment waits for the result', async () => {
  gateway.nextOutcome = { type: 'Accepted', billerReference: 'T-1' };
  await dispatcher.send(reference);

  expect(payment).toMatchObject({ status: 'SentToBiller', billerReference: 'T-1' });
  expect(balance()).toEqual(['647.50', '352.50']);
});

test('sending twice reaches the biller once', async () => {
  await dispatcher.send(reference);
  await dispatcher.send(reference);

  expect(gateway.submitted).toHaveLength(1);
});

test.each([
  ['Confirmed', 'Completed', '647.50'],
  ['Refused', 'Refunded', '1000.00'],
])('after %s, every later result is ignored', async (type, status, available) => {
  payment.status = 'Unknown';
  expect(await apply(type)).toEqual({ applied: true, status, ignoredReason: null });

  for (const later of ['Confirmed', 'Refused', 'Accepted', 'Indeterminate']) {
    expect(await apply(later)).toEqual({ applied: false, status, ignoredReason: 'PAYMENT_ALREADY_FINAL' });
  }
  expect(balance()).toEqual([available, '0.00']);
  expect(events.events).toHaveLength(1);
});

test('results that change nothing', async () => {
  expect(await apply('Confirmed')).toMatchObject({ applied: false, ignoredReason: 'PAYMENT_NOT_SENT' });
  payment.status = 'Unknown';
  expect(await apply('Indeterminate')).toMatchObject({ applied: false, ignoredReason: 'OUTCOME_NOT_FINAL' });
  await expect(outcomes.applyOutcome({ paymentReference: 'PL-X', outcome: {} })).rejects.toMatchObject({ code: 'PAYMENT_NOT_FOUND' });
});
