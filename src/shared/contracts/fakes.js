import { randomUUID } from 'node:crypto';
import { DomainError, ERROR_KINDS } from '../errors/domain-error.js';
import { Money } from '../money/money.js';
import { ADAPTER_CODE, OUTCOME_TYPE, PAYMENT_STATUS } from './data-shapes.js';

/**
 * Simple stand-ins that keep their data in memory. Use them in tests, and until the real
 * module is merged. They ignore tx, so they cannot show a rollback. The real modules need
 * their own database tests.
 */

const FAKE_BILLER = { id: 'biller-1', code: 'ELECTROCO', name: 'ElectroCo', adapterCode: ADAPTER_CODE.ELECTROCO, active: true };

export class FakeTransactionRunner {
  run(work) {
    return Promise.resolve({}).then(work);
  }
}

export class FakeAccountsPort {
  constructor(accounts = [{}]) {
    this.accounts = new Map(accounts.map((account) => {
      const full = {
        id: 'customer-1', role: 'Customer', verificationLevel: 'Basic', walletId: 'wallet-1',
        manualBlocked: false, blockedUntil: null, ...account,
      };
      return [full.id, full];
    }));
  }

  async getAccount(tx, id) {
    const account = this.accounts.get(id);
    if (!account) return null;
    return { ...account, blocked: account.manualBlocked || account.blockedUntil > new Date() };
  }

  async blockTemporarily(tx, id, until) {
    const account = this.accounts.get(id);
    if (!account) throw new DomainError(ERROR_KINDS.NOT_FOUND, 'ACCOUNT_NOT_FOUND', 'The account does not exist.');
    if (!(account.blockedUntil >= until)) account.blockedUntil = until;
    return this.getAccount(tx, id);
  }

  async getContact(id) {
    return this.accounts.has(id) ? { phoneNumber: '+201000000000', email: 'customer@example.test' } : null;
  }
}

/** One wallet balance for all tests, so it ignores walletId. */
export class FakeWalletPort {
  constructor(available = '1000.00') {
    this.available = new Money(available);
    this.held = new Money('0');
    this.commission = new Money('0');
    this.movements = new Map();
  }

  #once(type, paymentId, move) {
    const key = `${type}:${paymentId}`;
    if (!this.movements.has(key)) {
      move();
      this.movements.set(key, { ledgerEntryId: randomUUID() });
    }
    return this.movements.get(key);
  }

  #requireActiveHold(paymentId) {
    const finished = this.movements.has(`capture:${paymentId}`) || this.movements.has(`release:${paymentId}`);
    if (!this.movements.has(`hold:${paymentId}`) || finished) {
      throw new DomainError(ERROR_KINDS.CONFLICT, 'HOLD_NOT_ACTIVE', 'This payment has no active hold.');
    }
  }

  async hold(tx, { paymentId, amount }) {
    return this.#once('hold', paymentId, () => {
      if (this.available.compare(amount) < 0) {
        throw new DomainError(ERROR_KINDS.RULE_VIOLATION, 'INSUFFICIENT_FUNDS', 'There is not enough money in the wallet.');
      }
      this.available = this.available.subtract(amount);
      this.held = this.held.add(amount);
    });
  }

  async capture(tx, { paymentId, amount }) {
    return this.#once('capture', paymentId, () => {
      this.#requireActiveHold(paymentId);
      this.held = this.held.subtract(amount);
    });
  }

  async release(tx, { paymentId, amount }) {
    return this.#once('release', paymentId, () => {
      this.#requireActiveHold(paymentId);
      this.held = this.held.subtract(amount);
      this.available = this.available.add(amount);
    });
  }

  async creditCommission(tx, { paymentId, amount }) {
    return this.#once('commission', paymentId, () => {
      this.commission = this.commission.add(amount);
    });
  }
}

export class FakeCatalogPort {
  constructor(service = {}) {
    this.service = {
      id: 'service-1', name: 'Electricity', categoryId: 'category-1', biller: FAKE_BILLER,
      requiredInputFields: ['meterNumber'], minAmount: null, maxAmount: null, ...service,
    };
  }

  async getActiveService(serviceId) {
    if (serviceId !== this.service.id || !this.service.biller.active) {
      throw new DomainError(ERROR_KINDS.NOT_FOUND, 'SERVICE_NOT_AVAILABLE', 'This service is not available.');
    }
    return this.service;
  }

  async getBiller(billerId) {
    if (billerId !== this.service.biller.id) {
      throw new DomainError(ERROR_KINDS.NOT_FOUND, 'BILLER_NOT_FOUND', 'The biller does not exist.');
    }
    return this.service.biller;
  }
}

/** Always 2.50 EGP, with 40% commission. */
export class FakeFeesPort {
  records = [];

  async quote() {
    return { serviceFee: new Money('2.50'), feeRuleId: 'fee-rule-1', feeRuleVersion: 'fake-v1', promotionId: null };
  }

  async commissionFor(fee) {
    return { amount: new Money(fee.multiply('0.40').toString()), policyVersion: 'fake-v1' };
  }

  async recordFinancials(tx, data) {
    this.records.push(data);
  }
}

/** Approves everything. Pass another result to test a refusal. */
export class FakeFraudPort {
  constructor(result = { approved: true, reasonCode: null, message: null }) {
    this.result = result;
  }

  async evaluate() {
    return this.result;
  }
}

export class FakeAuditPort {
  entries = [];

  async record(tx, entry) {
    this.entries.push(entry);
  }
}

/** Returns a 350.00 EGP bill, and whatever outcome the test sets in nextOutcome. */
export class FakeBillerGateway {
  constructor(outcomeType = OUTCOME_TYPE.CONFIRMED) {
    this.nextOutcome = { type: outcomeType };
    this.submitted = [];
  }

  async inquire({ inputs, amount }) {
    return {
      accountReference: Object.values(inputs)[0],
      billAmount: amount ?? new Money('350.00'),
      customerName: 'Test Customer',
    };
  }

  async submitPayment(request) {
    this.submitted.push(request);
    return this.queryStatus(request);
  }

  async queryStatus({ paymentReference }) {
    return { billerReference: `fake-${paymentReference}`, occurredAt: new Date(), ...this.nextOutcome };
  }
}

/** Accepts the first final outcome of each payment and ignores later ones. */
export class FakePaymentOutcomePort {
  statuses = new Map();

  async applyOutcome({ paymentReference, outcome }) {
    const finished = this.statuses.get(paymentReference);
    if (finished) return { applied: false, status: finished, ignoredReason: 'PAYMENT_ALREADY_FINAL' };

    const status = {
      [OUTCOME_TYPE.CONFIRMED]: PAYMENT_STATUS.COMPLETED,
      [OUTCOME_TYPE.REFUSED]: PAYMENT_STATUS.REFUNDED,
    }[outcome.type];
    if (!status) return { applied: false, status: PAYMENT_STATUS.UNKNOWN, ignoredReason: 'OUTCOME_NOT_FINAL' };

    this.statuses.set(paymentReference, status);
    return { applied: true, status, ignoredReason: null };
  }
}

/** Give it the payments your test needs. It filters by biller only, not by date. */
export class FakePaymentQueryPort {
  constructor(payments = []) {
    this.payments = payments;
  }

  async findForReconciliation(billerId) {
    return this.payments.filter((payment) => payment.billerId === billerId);
  }

  async getByReference(reference) {
    return this.payments.find((payment) => payment.reference === reference) ?? null;
  }
}

export class FakeEventPublisher {
  events = [];

  async publish(tx, event) {
    this.events.push(event);
  }
}
