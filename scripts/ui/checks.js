// The checks behind "Run all checks". Each one uses the real API.

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const digits = () => String(Math.floor(10_000_000 + Math.random() * 89_999_999));
const inPiasters = (amount) => Math.round(Number(amount) * 100);

/** Fails the check with a clear message. */
function expect(what, actual, wanted) {
  if (actual !== wanted) throw new Error(`${what}: expected ${wanted}, but got ${actual}`);
}

// The service IDs come from scripts/seed.js.
export const BILLERS = {
  electroco: {
    name: 'ElectroCo', service: '00000000-0000-4000-8000-000000000801', field: 'meterNumber', label: 'Meter number', account: digits,
  },
  aquaco: {
    name: 'AquaCo', service: '00000000-0000-4000-8000-000000000802', field: 'accountNumber', label: 'Account number', account: digits,
  },
  topupnet: {
    name: 'TopUpNet', service: '00000000-0000-4000-8000-000000000803', field: 'phoneNumber', label: 'Phone number', account: () => `010${digits()}`, amount: '50.00',
  },
};

/** Helpers around the API. `call` throws when PayLink answers with an error. */
export function createActions({ call, setBiller, tokens }) {
  const actions = {
    setBiller,
    async newCustomer(money) {
      const login = { identifier: `test-${crypto.randomUUID()}@example.test`, password: crypto.randomUUID() };
      const { id } = await call('POST', '/auth/register', null, { ...login, phoneNumber: '+201000000000' });
      const { accessToken: token } = await call('POST', '/auth/login', null, login);
      if (money) await call('POST', '/wallet/top-ups', token, { amount: money });
      return { id, token, name: login.identifier };
    },
    inquire(token, biller, account = BILLERS[biller].account(), amount = BILLERS[biller].amount) {
      const { service, field } = BILLERS[biller];
      return call('POST', '/inquiries', token, { serviceId: service, inputs: { [field]: account }, amount });
    },
    pay: (token, inquiryId, key = crypto.randomUUID()) => call('POST', '/payments', token, { inquiryId }, { 'Idempotency-Key': key }),
    async payBill(customer, biller) {
      const { inquiryId } = await actions.inquire(customer.token, biller);
      return actions.pay(customer.token, inquiryId);
    },
    /** Asks until the payment has this status. */
    async waitFor(token, reference, status, seconds = 15) {
      let payment;
      for (const end = Date.now() + seconds * 1000; Date.now() < end; await wait(500)) {
        payment = await call('GET', `/payments/${reference}`, token);
        if (payment.status === status) return payment;
      }
      throw new Error(`The payment is ${payment.status}, not ${status}, after ${seconds} seconds`);
    },
    async waitForSms(reference, seconds = 20) {
      for (const end = Date.now() + seconds * 1000; Date.now() < end; await wait(500)) {
        const messages = await call('GET', '/support/notifications?channel=SMS&limit=100', tokens.support);
        const sms = messages.find((message) => message.paymentReference === reference && message.status === 'Delivered');
        if (sms) return sms.messageContent;
      }
      throw new Error(`No SMS after ${seconds} seconds`);
    },
    async history(reference) {
      const { history } = await call('GET', `/support/payments/${reference}`, tokens.support);
      return history.map(({ newState }) => newState).join(' → ');
    },
    async expectWallet(token, available, held) {
      const wallet = await call('GET', '/wallet', token);
      expect('Available money', wallet.available, available);
      expect('Held money', wallet.held, held);
    },
    async statusOf(path, token) {
      try {
        await call('GET', path, token);
        return 200;
      } catch (error) {
        return error.status;
      }
    },
  };
  return actions;
}

/** [title, check]. A check returns a short text about what happened, or throws. */
export const CHECKS = [
  ['Pay an electricity bill', async (a) => {
    const customer = await a.newCustomer('1000.00');
    const payment = await a.payBill(customer, 'electroco');
    expect('Status', payment.status, 'Completed');
    expect('Total', payment.totalAmount, '352.50');
    await a.expectWallet(customer.token, '647.50', '0.00');
    return 'The bill of 350.00 and the fee of 2.50 were taken once. 647.50 is left.';
  }],
  ['Pay a water bill and a mobile top-up', async (a) => {
    const customer = await a.newCustomer('1000.00');
    expect('AquaCo', (await a.payBill(customer, 'aquaco')).status, 'Completed');
    const topUp = await a.payBill(customer, 'topupnet');
    await a.waitFor(customer.token, topUp.reference, 'Completed');
    await a.expectWallet(customer.token, '526.50', '0.00');
    return 'AquaCo (XML) and TopUpNet (answers later) both completed.';
  }],
  ['Hard case 1: the same request twice', async (a) => {
    const customer = await a.newCustomer('1000.00');
    const { inquiryId } = await a.inquire(customer.token, 'electroco');
    const key = crypto.randomUUID();
    const [first, second] = await Promise.all([a.pay(customer.token, inquiryId, key), a.pay(customer.token, inquiryId, key)]);
    expect('Second reference', second.reference, first.reference);
    await a.waitFor(customer.token, first.reference, 'Completed');
    await a.expectWallet(customer.token, '647.50', '0.00');
    return 'Two requests at the same moment gave one payment and one charge.';
  }],
  ['Hard case 3: AquaCo refuses', async (a) => {
    const customer = await a.newCustomer('1000.00');
    const { inquiryId } = await a.inquire(customer.token, 'aquaco');
    await a.setBiller('aquaco', 'refuse');
    const { reference } = await a.pay(customer.token, inquiryId);
    await a.waitFor(customer.token, reference, 'Refunded');
    await a.expectWallet(customer.token, '1000.00', '0.00');
    expect('History', await a.history(reference), 'Initiated → FundsHeld → SentToBiller → Failed → Refunded');
    return `All the money came back. SMS: “${await a.waitForSms(reference)}”`;
  }],
  ['Hard case 4: two payments, money for one', async (a) => {
    const customer = await a.newCustomer('500.00');
    const bills = [await a.inquire(customer.token, 'electroco'), await a.inquire(customer.token, 'electroco')];
    const payments = await Promise.all(bills.map(({ inquiryId }) => a.pay(customer.token, inquiryId)));
    expect('Results', payments.map(({ status }) => status).sort((one, other) => one.localeCompare(other)).join(' and '), 'Completed and Rejected');
    await a.expectWallet(customer.token, '147.50', '0.00');
    return 'One completed, the other was rejected, and the balance is not negative.';
  }],
  ['Hard case 6: TopUpNet sends its result twice', async (a) => {
    const customer = await a.newCustomer('100.00');
    await a.setBiller('topupnet', 'repeat');
    const { reference } = await a.payBill(customer, 'topupnet');
    await a.waitFor(customer.token, reference, 'Completed');
    await wait(1500); // time for the second one
    await a.expectWallet(customer.token, '49.00', '0.00');
    return 'The payment completed once, with one charge of 51.00.';
  }],
  ['TopUpNet says “failed” later', async (a) => {
    const customer = await a.newCustomer('100.00');
    await a.setBiller('topupnet', 'fail');
    const { reference } = await a.payBill(customer, 'topupnet');
    await a.waitFor(customer.token, reference, 'Refunded');
    await a.expectWallet(customer.token, '100.00', '0.00');
    return 'All the money came back.';
  }],
  ['ElectroCo is down, AquaCo still works', async (a) => {
    const customer = await a.newCustomer('1000.00');
    const { inquiryId } = await a.inquire(customer.token, 'electroco');
    await a.setBiller('electroco', 'down');
    const [electricity, water] = await Promise.all([a.pay(customer.token, inquiryId), a.payBill(customer, 'aquaco')]);
    expect('ElectroCo', electricity.status, 'Unknown');
    expect('AquaCo', water.status, 'Completed');
    await a.expectWallet(customer.token, '225.00', '352.50');
    return 'AquaCo completed. The 352.50 for ElectroCo stays held, because the result is not known.';
  }],
  ['Hard case 7: the biller says “paid”, PayLink says “refunded”', async (a, { call, tokens }) => {
    const customer = await a.newCustomer('1000.00');
    const { inquiryId } = await a.inquire(customer.token, 'electroco');
    await a.setBiller('electroco', 'refuse');
    const { reference } = await a.pay(customer.token, inquiryId);
    await a.waitFor(customer.token, reference, 'Refunded');
    const { results } = await a.compare('ELECTROCO', `externalReference,amount,outcome\n${reference},350.00,Paid`);
    expect('Result', results.find(({ description }) => description.includes(reference))?.resultType, 'StatusMismatch');
    expect('Payment', (await call('GET', `/support/payments/${reference}`, tokens.support)).status, 'Refunded');
    return 'The difference is shown, and the payment did not change.';
  }],
  ['An agent pays for a customer', async (a, { call, tokens }) => {
    const customer = await a.newCustomer('400.00');
    const before = await call('GET', '/wallet', tokens.agent);
    const { inquiryId } = await a.inquire(tokens.agent, 'electroco');
    const body = { inquiryId, customerId: customer.id };
    const payment = await call('POST', '/agent/payments', tokens.agent, body, { 'Idempotency-Key': crypto.randomUUID() });
    expect('Status', payment.status, 'Completed');
    await a.expectWallet(customer.token, '47.50', '0.00');
    const after = await call('GET', '/wallet', tokens.agent);
    expect('Commission in piasters', inPiasters(after.available) - inPiasters(before.available), 100);
    return 'The customer paid 352.50, and the agent earned 1.00.';
  }],
  ['Only the right role can read the audit log', async (a, { tokens }) => {
    expect('Without a login', await a.statusOf('/admin/audit-logs', null), 401);
    expect('A customer', await a.statusOf('/admin/audit-logs', tokens.customer), 403);
    expect('An administrator', await a.statusOf('/admin/audit-logs', tokens.admin), 200);
    return 'No login gives 401, a customer gets 403, and an administrator can read it.';
  }],
  ['Hard case 2: ElectroCo is too slow (about 80 seconds)', async (a) => {
    const customer = await a.newCustomer('1000.00');
    const { inquiryId } = await a.inquire(customer.token, 'electroco');
    await a.setBiller('electroco', 'slow');
    const payment = await a.pay(customer.token, inquiryId);
    await a.setBiller('electroco', 'normal');
    expect('Status after 10 seconds', payment.status, 'Unknown');
    await a.expectWallet(customer.token, '647.50', '352.50');
    await a.waitFor(customer.token, payment.reference, 'Completed', 100);
    await a.expectWallet(customer.token, '647.50', '0.00');
    return 'It was Unknown with the money held. One minute later PayLink asked again and completed it once.';
  }],
];
