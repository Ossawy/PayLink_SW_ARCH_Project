import { describe, expect, test } from '@jest/globals';
import { DomainError, ERROR_KINDS } from '../errors/domain-error.js';
import { Money } from '../money/money.js';
import { OUTCOME_TYPE, PAYMENT_STATUS } from './data-shapes.js';
import { createEvent, EVENT_TYPE } from './events.js';
import {
  FakeAccountsPort, FakeAuditPort, FakeBillerGateway, FakeCatalogPort, FakeEventPublisher, FakeFeesPort,
  FakeFraudPort, FakePaymentOutcomePort, FakePaymentQueryPort, FakeTransactionRunner, FakeWalletPort,
} from './fakes.js';

const tx = {};
const payment = { paymentId: 'payment-1', walletId: 'wallet-1', amount: new Money('352.50'), reason: 'test' };

test('FakeTransactionRunner gives a tx to the work and returns its result', async () => {
  await expect(new FakeTransactionRunner().run(async (client) => ({ client }))).resolves.toEqual({ client: {} });
});

test('FakeAccountsPort finds and blocks accounts, and returns null for unknown ones', async () => {
  const accounts = new FakeAccountsPort();
  const until = new Date(Date.now() + 600_000);
  expect(await accounts.getAccount(tx, 'customer-1')).toMatchObject({ blocked: false });
  await accounts.blockTemporarily(tx, 'customer-1', until, 'velocity');
  await accounts.blockTemporarily(tx, 'customer-1', new Date(), 'must not shorten the block');

  expect(await accounts.getAccount(tx, 'customer-1')).toMatchObject({ walletId: 'wallet-1', blocked: true, blockedUntil: until });
  expect(await accounts.getContact('customer-1')).toMatchObject({ phoneNumber: expect.any(String) });
  expect([await accounts.getAccount(tx, 'nobody'), await accounts.getContact('nobody')]).toEqual([null, null]);
  await expect(accounts.blockTemporarily(tx, 'nobody', until, 'x')).rejects.toMatchObject({ code: 'ACCOUNT_NOT_FOUND' });
});

describe('FakeWalletPort', () => {
  test('moves money once even when it is called twice', async () => {
    const wallet = new FakeWalletPort('1000.00');
    const first = await wallet.hold(tx, payment);
    const second = await wallet.hold(tx, payment);

    expect(second).toEqual(first);
    expect([wallet.available, wallet.held].map(String)).toEqual(['647.50', '352.50']);
    await wallet.capture(tx, payment);
    await wallet.capture(tx, payment);
    expect([wallet.available, wallet.held].map(String)).toEqual(['647.50', '0.00']);
    await expect(wallet.release(tx, payment)).rejects.toMatchObject({ code: 'HOLD_NOT_ACTIVE' });
  });

  test('returns released money, and pays commission separately', async () => {
    const wallet = new FakeWalletPort('1000.00');
    await wallet.hold(tx, payment);
    await wallet.release(tx, payment);
    await wallet.creditCommission(tx, { ...payment, amount: new Money('1.00') });

    expect([wallet.available, wallet.held, wallet.commission].map(String)).toEqual(['1000.00', '0.00', '1.00']);
  });

  test('refuses a hold above the balance and a capture without a hold', async () => {
    const wallet = new FakeWalletPort('352.49');

    await expect(wallet.hold(tx, payment)).rejects.toMatchObject({ code: 'INSUFFICIENT_FUNDS' });
    await expect(wallet.capture(tx, payment)).rejects.toMatchObject({ code: 'HOLD_NOT_ACTIVE' });
    expect(wallet.available.toString()).toBe('352.49');
  });
});

test('FakeCatalogPort returns its service and refuses others', async () => {
  const catalog = new FakeCatalogPort();

  expect(await catalog.getActiveService('service-1')).toMatchObject({ biller: { adapterCode: 'ELECTROCO' } });
  expect(await catalog.getBiller('biller-1')).toMatchObject({ name: 'ElectroCo' });
  await expect(catalog.getActiveService('other')).rejects.toMatchObject({ code: 'SERVICE_NOT_AVAILABLE' });
  await expect(catalog.getBiller('other')).rejects.toMatchObject({ code: 'BILLER_NOT_FOUND' });
});

test('FakeFeesPort quotes 2.50, gives 40% commission and saves records', async () => {
  const fees = new FakeFeesPort();
  const { serviceFee, feeRuleId, feeRuleVersion, promotionId } = await fees.quote();
  const commission = await fees.commissionFor(serviceFee);
  await fees.recordFinancials(tx, { paymentId: 'payment-1' });

  expect(serviceFee.toString()).toBe('2.50');
  expect({ feeRuleId, feeRuleVersion, promotionId }).toEqual({ feeRuleId: 'fee-rule-1', feeRuleVersion: 'fake-v1', promotionId: null });
  expect(commission.amount.toString()).toBe('1.00');
  expect(fees.records).toHaveLength(1);
});

test('FakeFraudPort approves unless the test sets a refusal', async () => {
  const refusal = { approved: false, reasonCode: 'DAILY_LIMIT', message: 'Daily limit reached.' };

  expect(await new FakeFraudPort().evaluate()).toMatchObject({ approved: true });
  expect(await new FakeFraudPort(refusal).evaluate()).toEqual(refusal);
});

test('FakeAuditPort and FakeEventPublisher keep what they receive', async () => {
  const audit = new FakeAuditPort();
  const publisher = new FakeEventPublisher();
  const event = createEvent(EVENT_TYPE.PAYMENT_COMPLETED, { reference: 'PL-1' });
  await audit.record(tx, { action: 'PaymentCompleted' });
  await publisher.publish(tx, event);

  expect(audit.entries).toEqual([{ action: 'PaymentCompleted' }]);
  expect(publisher.events).toEqual([event]);
});

test('FakeBillerGateway returns a bill and the outcome the test chose', async () => {
  const gateway = new FakeBillerGateway(OUTCOME_TYPE.INDETERMINATE);
  const bill = await gateway.inquire({ inputs: { meterNumber: '123' } });
  const topUp = await gateway.inquire({ inputs: { phoneNumber: '010' }, amount: new Money('50.00') });

  expect([bill.accountReference, bill.billAmount.toString(), topUp.billAmount.toString()]).toEqual(['123', '350.00', '50.00']);
  expect(await gateway.submitPayment({ paymentReference: 'PL-1' })).toMatchObject({ type: 'Indeterminate' });
  gateway.nextOutcome = { type: OUTCOME_TYPE.CONFIRMED };
  expect(await gateway.queryStatus({ paymentReference: 'PL-1' })).toMatchObject({ type: 'Confirmed' });
  expect(gateway.submitted).toHaveLength(1);
});

test('FakePaymentOutcomePort ignores repeated and unclear outcomes', async () => {
  const outcomes = new FakePaymentOutcomePort();
  const report = (type) => ({ paymentReference: 'PL-1', outcome: { type }, source: 'Callback', evidenceId: 'callback-1' });

  expect(await outcomes.applyOutcome(report('Accepted'))).toMatchObject({ applied: false, ignoredReason: 'OUTCOME_NOT_FINAL' });
  expect(await outcomes.applyOutcome(report('Confirmed'))).toEqual({ applied: true, status: PAYMENT_STATUS.COMPLETED, ignoredReason: null });
  expect(await outcomes.applyOutcome(report('Refused'))).toEqual({
    applied: false, status: PAYMENT_STATUS.COMPLETED, ignoredReason: 'PAYMENT_ALREADY_FINAL',
  });
});

test('FakePaymentQueryPort searches the payments it was given', async () => {
  const saved = { reference: 'PL-1', billerId: 'biller-1' };
  const queries = new FakePaymentQueryPort([saved, { reference: 'PL-2', billerId: 'biller-2' }]);

  expect(await queries.findForReconciliation('biller-1', '2026-12-16')).toEqual([saved]);
  expect(await queries.getByReference('PL-1')).toBe(saved);
  expect(await queries.getByReference('missing')).toBeNull();
});

test('createEvent fills the envelope and refuses unknown types', () => {
  const event = createEvent(EVENT_TYPE.PAYMENT_FAILED, { reference: 'PL-1' });

  expect(event).toEqual({
    eventId: expect.any(String), type: 'payment.failed', version: 1, occurredAt: expect.any(String), payload: { reference: 'PL-1' },
  });
  expect(() => createEvent('payment.exploded', {})).toThrow(TypeError);
});

test('DomainError keeps its kind, code and details', () => {
  const error = new DomainError(ERROR_KINDS.INVALID, 'BAD_INPUT', 'Check the form.', { field: 'amount' });

  expect(error).toBeInstanceOf(Error);
  expect(error).toMatchObject({ kind: 'Invalid', code: 'BAD_INPUT', message: 'Check the form.', details: { field: 'amount' } });
  expect(() => new DomainError('Strange', 'X', 'x')).toThrow(TypeError);
});
