import { setTimeout as wait } from 'node:timers/promises';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from '@jest/globals';
import { Money } from '../../src/shared/money/money.js';
import { serverUrl, startPayLink } from '../paylink-app.js';

// NFR-3: a problem at one biller does not stop the others.
const BILLERS = ['electroco', 'aquaco', 'topupnet'];
const TOTALS = { electroco: '352.50', aquaco: '422.50', topupnet: '51.00' };

(serverUrl ? describe : describe.skip)('one biller has a problem', () => {
  let paylink;
  let inquiries;
  let accounts = 10_000_000;

  beforeAll(async () => {
    paylink = await startPayLink({ timeoutMs: 1000 });
  }, 30_000);
  afterAll(() => paylink?.stop());

  beforeEach(async () => {
    for (const name of BILLERS) await paylink.controlBiller({ mode: 'normal', delayMs: 0 }, name);
    await paylink.newCustomer('1000.00');
    accounts += 1; // AquaCo accepts one payment for each account
    const { serviceIds } = paylink;
    inquiries = {
      electroco: await paylink.inquire({ meterNumber: '12345678' }, undefined, serviceIds.electroco),
      aquaco: await paylink.inquire({ accountNumber: String(accounts) }, undefined, serviceIds.aquaco),
      topupnet: await paylink.inquire({ phoneNumber: '01012345678' }, '50.00', serviceIds.topupnet),
    };
  });

  /** Pays all three bills at the same moment, and returns the billers in the order of their answers. */
  async function payAll() {
    const references = {};
    const order = [];
    await Promise.all(BILLERS.map(async (name) => {
      const { body } = await paylink.pay(inquiries[name].inquiryId);
      references[name] = body.reference;
      order.push(name);
    }));
    return { references, order };
  }

  const lastStatus = async (reference) => (await paylink.statuses(reference)).at(-1);

  /** TopUpNet sends its result a moment later, so this waits for it. */
  async function expectCompleted(reference) {
    for (let tries = 0; tries < 100 && await lastStatus(reference) !== 'Completed'; tries += 1) await wait(20);
    expect(await lastStatus(reference)).toBe('Completed');
  }

  async function expectOnlyThisOneWaits(problem, references) {
    for (const name of BILLERS.filter((other) => other !== problem)) await expectCompleted(references[name]);
    expect(await lastStatus(references[problem])).toBe('Unknown');

    const available = BILLERS.reduce((money, name) => money.subtract(new Money(TOTALS[name])), new Money('1000.00'));
    expect(await paylink.balance()).toEqual([available.toString(), TOTALS[problem]]);
  }

  test.each(BILLERS)('%s is down: the other two payments complete, and only its money stays held', async (problem) => {
    await paylink.controlBiller({ mode: 'down' }, problem);
    const { references } = await payAll();

    await expectOnlyThisOneWaits(problem, references);
  });

  test.each(BILLERS)('%s is too slow: the other two do not wait for it', async (problem) => {
    await paylink.controlBiller({ mode: 'slow', delayMs: 1500 }, problem);
    const { references, order } = await payAll();

    expect(order.at(-1)).toBe(problem);
    await expectOnlyThisOneWaits(problem, references);
  });
});
