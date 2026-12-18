/* global document, Option */
import { BILLERS, CHECKS, createActions } from './checks.js';

const $ = (id) => document.getElementById(id);
const tokens = {}; // role → login token of the demo user
let customer; // the customer of the Customer tab: { id, name, token }
let bill; // the last bill: { inquiryId, key }

// ---------- Talking to PayLink ----------

async function send(method, path, { token, body, headers } = {}) {
  const response = await fetch(path, {
    method,
    headers: { ...(body && { 'content-type': 'application/json' }), ...(token && { authorization: `Bearer ${token}` }), ...headers },
    body: body && JSON.stringify(body),
  });
  const answer = await response.json().catch(() => ({ message: 'The answer is not JSON' }));
  if (!path.endsWith('login')) { // never show a token
    $('last').textContent = `${method} ${path} → ${response.status}\n${JSON.stringify(answer, null, 2)}`;
  }
  if (!response.ok) throw Object.assign(new Error(answer.message), { status: response.status });
  return answer;
}

const call = (method, path, token, body, headers) => send(method, `/api${path}`, { token, body, headers });

/** AquaCo normally needs 2.5 seconds. "slow" is longer than PayLink's limit of 10 seconds. */
const NORMAL_DELAYS = { electroco: 0, aquaco: 2500, topupnet: 0 };
const setBiller = (biller, mode) => send('POST', `/mocks/${biller}`, {
  body: { mode, delayMs: mode === 'slow' ? 12_000 : NORMAL_DELAYS[biller] },
});
const allNormal = () => Promise.all(Object.keys(BILLERS).map((biller) => setBiller(biller, 'normal')));

const actions = createActions({ call, setBiller, tokens });

/** Compares a settlement file with today's payments. It is not final, so no report is saved. */
actions.compare = async (billerCode, settlementCsv) => {
  const biller = (await call('GET', '/billers')).find(({ code }) => code === billerCode);
  const settlementDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
  return call('POST', '/admin/reconciliation/runs', tokens.admin, {
    billerId: biller.id, settlementDate, settlementCsv, isFinalSettlement: false,
  });
};

// ---------- Showing things ----------

const COLORS = {
  Completed: 'good', Delivered: 'good', Rejected: 'bad', Refunded: 'bad', Failed: 'bad', Undelivered: 'bad', Unknown: 'wait', SentToBiller: 'wait', Pending: 'wait',
};

function say(text, color = 'good') {
  $('message').textContent = text;
  $('message').className = color;
}

/** Text is always added as text, never as HTML. */
function element(tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

/** Shows rows as a table. columns: { title: (row) => text or element } */
function table(box, rows, columns) {
  if (!rows.length) {
    box.replaceChildren(element('p', 'Nothing yet.', 'muted'));
    return;
  }
  const node = element('table');
  const head = node.createTHead().insertRow();
  for (const title of Object.keys(columns)) head.append(element('th', title));
  const body = node.createTBody();
  for (const row of rows) {
    const line = body.insertRow();
    for (const value of Object.values(columns)) line.insertCell().append(value(row) ?? '');
  }
  box.replaceChildren(node);
}

const time = (value) => (value ? new Date(value).toLocaleTimeString() : '');
const status = (value) => element('span', value, COLORS[value]);
const result = (payment) => element('p', `${payment.reference}: ${payment.status}. ${payment.reason ?? ''}`, COLORS[payment.status]);

/** Runs the work of a button, and shows an error instead of hiding it. */
function onClick(id, work) {
  $(id).addEventListener('click', async () => {
    $(id).disabled = true;
    try {
      if (id !== 'login' && !tokens.admin) throw new Error('Log in the demo users first.');
      await work();
    } catch (error) {
      say(error.message, 'bad');
    }
    $(id).disabled = false;
  });
}

// ---------- Tabs and login ----------

const loaders = { customer: showCustomer, agent: showAgent, support: showMessages, admin: showAdmin, billers: showBillers };

async function openTab(name) {
  for (const tab of document.querySelectorAll('[role=tab]')) tab.setAttribute('aria-selected', tab.dataset.tab === name);
  for (const section of document.querySelectorAll('section')) section.classList.toggle('open', section.id === name);
  sessionStorage.setItem('tab', name);
  if (loaders[name] && tokens.admin) await loaders[name]().catch((error) => say(error.message, 'bad'));
}
for (const tab of document.querySelectorAll('[role=tab]')) tab.addEventListener('click', () => openTab(tab.dataset.tab));

async function logIn() {
  Object.assign(tokens, await send('POST', '/demo-login'));
  if (!customer || customer.isDemo) {
    customer = { id: (await call('GET', '/accounts/me', tokens.customer)).id, name: 'demo-customer@example.test', token: tokens.customer, isDemo: true };
  }
}
onClick('login', async () => {
  await logIn();
  say('The demo customer, agent, support and administrator are logged in for 15 minutes.');
  await openTab(sessionStorage.getItem('tab') ?? 'checks');
});

// ---------- Test everything ----------

const checks = CHECKS.map(([title, check]) => {
  const line = $('check-rows').insertRow();
  const answer = element('span', 'Not run', 'muted');
  const text = element('span');
  const button = element('button', 'Run');
  button.setAttribute('aria-label', `Run: ${title}`);
  for (const value of [title, answer, text, button]) line.insertCell().append(value);
  const show = (word, color, details) => {
    answer.textContent = word;
    answer.className = color;
    text.textContent = details;
  };
  async function run() {
    show('Running…', 'wait', '');
    let passed = false;
    try {
      show('Passed', 'good', await check(actions, { call, tokens }));
      passed = true;
    } catch (error) {
      show('Failed', 'bad', error.message);
    }
    await allNormal();
    return passed;
  }
  return { button, run };
});

/** One after the other, because they all change the same billers. */
async function runChecks(chosen) {
  const buttons = [$('run-all'), ...checks.map(({ button }) => button)];
  for (const button of buttons) button.disabled = true;
  let passed = 0;
  try {
    await logIn(); // new tokens, so that they do not end during the checks
    await allNormal();
    for (const [index, { run }] of chosen.entries()) {
      $('summary').textContent = `Running ${index + 1} of ${chosen.length}…`;
      $('summary').className = 'wait';
      if (await run()) passed += 1;
    }
    $('summary').textContent = `${passed} of ${chosen.length} passed`;
    $('summary').className = passed === chosen.length ? 'good' : 'bad';
  } catch (error) {
    $('summary').textContent = error.message;
    $('summary').className = 'bad';
  }
  for (const button of buttons) button.disabled = false;
}
$('run-all').addEventListener('click', () => runChecks(checks));
for (const check of checks) check.button.addEventListener('click', () => runChecks([check]));

// ---------- Customer ----------

async function showCustomer() {
  const wallet = await call('GET', '/wallet', customer.token);
  $('who').textContent = customer.name;
  $('available').textContent = wallet.available;
  $('held').textContent = wallet.held;
  table($('movements'), await call('GET', '/wallet/transactions', customer.token), {
    Time: (m) => time(m.createdAt), Type: (m) => m.type, Available: (m) => m.availableDelta, Held: (m) => m.heldDelta, Reference: (m) => m.reference,
  });
  table($('payments'), await call('GET', '/payments', customer.token), {
    Time: (p) => time(p.createdAt),
    Reference: (p) => p.reference,
    Status: (p) => status(p.status),
    Total: (p) => p.totalAmount,
    Reason: (p) => p.reason,
    '': (p) => {
      const button = element('button', 'History');
      button.addEventListener('click', async () => {
        $('reference').value = p.reference;
        await openTab('support');
        $('find').click();
      });
      return button;
    },
  });
}

for (const [value, { name }] of Object.entries(BILLERS)) {
  $('biller').add(new Option(name, value));
  $('settlement-biller').add(new Option(name, value.toUpperCase()));
}
function chooseBiller() {
  const biller = BILLERS[$('biller').value];
  $('account-label').textContent = biller.label;
  $('account').value = biller.account();
  $('amount-box').hidden = !biller.amount;
  $('pay').disabled = true;
  $('pay-again').disabled = true;
  $('bill').replaceChildren();
}
$('biller').addEventListener('change', chooseBiller);

onClick('top-up', async () => {
  const { status: answer } = await call('POST', '/wallet/top-ups', customer.token, { amount: $('top-up-amount').value });
  say(`The top-up is ${answer}.`);
  await showCustomer();
});
onClick('new-customer', async () => {
  customer = await actions.newCustomer();
  chooseBiller();
  say('This is a new customer with an empty wallet.');
  await showCustomer();
});
onClick('inquire', async () => {
  const biller = $('biller').value;
  const answer = await actions.inquire(customer.token, biller, $('account').value, BILLERS[biller].amount && $('amount').value);
  bill = { inquiryId: answer.inquiryId, key: crypto.randomUUID() };
  const owner = answer.customerName ? `, for ${answer.customerName}` : '';
  $('bill').replaceChildren(element('p', `Bill ${answer.billAmount} + fee ${answer.serviceFee} = ${answer.totalAmount} EGP${owner}`));
  $('pay').disabled = false;
  $('pay-again').disabled = true;
});
async function payBill() {
  say('Paying…', 'wait');
  let payment = await actions.pay(customer.token, bill.inquiryId, bill.key);
  if (payment.status === 'SentToBiller') { // TopUpNet sends its result later
    payment = await actions.waitFor(customer.token, payment.reference, 'Completed', 4)
      .catch(() => call('GET', `/payments/${payment.reference}`, customer.token));
  }
  $('bill').replaceChildren(result(payment));
  say(`The payment is ${payment.status}.`, COLORS[payment.status]);
  $('pay-again').disabled = false;
  await showCustomer();
}
onClick('pay', payBill);
onClick('pay-again', payBill);

// ---------- Agent ----------

async function showAgent() {
  $('agent-available').textContent = (await call('GET', '/wallet', tokens.agent)).available;
}
onClick('cash', async () => {
  await call('POST', '/agent/cash-deposits', tokens.agent, { amount: $('cash-amount').value, customerId: customer.id });
  say(`The cash is in the wallet of ${customer.name}.`);
});
onClick('agent-pay', async () => {
  const { inquiryId } = await actions.inquire(tokens.agent, 'electroco');
  const body = { inquiryId, customerId: customer.id };
  const payment = await call('POST', '/agent/payments', tokens.agent, body, { 'Idempotency-Key': crypto.randomUUID() });
  $('agent-result').replaceChildren(result(payment));
  say(`The payment is ${payment.status}.`, COLORS[payment.status]);
  await showAgent();
});

// ---------- Support ----------

async function showMessages() {
  table($('messages'), await call('GET', '/support/notifications?limit=20', tokens.support), {
    Time: (m) => time(m.createdAt),
    Channel: (m) => m.channel,
    Status: (m) => status(m.status),
    Retries: (m) => String(m.retryCount),
    Message: (m) => m.messageContent,
  });
}
onClick('load-messages', showMessages);
onClick('find', async () => {
  const payment = await call('GET', `/support/payments/${encodeURIComponent($('reference').value.trim())}`, tokens.support);
  table($('details'), payment.history, {
    Time: (h) => time(h.createdAt),
    Status: (h) => status(h.newState),
    Reason: (h) => h.customerMessage ?? h.reason,
    'Biller’s code': (h) => h.providerErrorCode,
  });
  $('details').prepend(element('p', `${payment.biller.name}, ${payment.totalAmount} EGP`));
});
for (const action of ['block', 'unblock']) {
  onClick(action, async () => {
    await call('POST', `/support/accounts/${customer.id}/${action}`, tokens.support, { reason: 'Test page' });
    say(`${customer.name} is ${action}ed.`);
  });
}

// ---------- Administrator ----------

async function showAdmin() {
  table($('fees'), await call('GET', '/admin/fee-rules', tokens.admin), {
    Type: (f) => f.strategy_type,
    Values: (f) => Object.entries(f.configured_values).map(([name, value]) => `${name} ${value}`).join(', '),
  });
  table($('limits'), await call('GET', '/admin/limit-rules', tokens.admin), {
    Level: (l) => l.verification_level, 'Each day': (l) => l.daily_limit, 'One payment': (l) => `${l.minimum_amount} to ${l.maximum_amount}`,
  });
  table($('audit'), await call('GET', '/admin/audit-logs?limit=20', tokens.admin), {
    Time: (l) => time(l.createdAt), Who: (l) => l.actorType, Action: (l) => l.action, Reason: (l) => l.reason,
  });
}
onClick('load-admin', showAdmin);
onClick('fill-csv', async () => {
  const lines = ['externalReference,amount,outcome'];
  for (const { reference, billAmount } of await call('GET', '/payments', customer.token)) {
    const { biller } = await call('GET', `/support/payments/${reference}`, tokens.support);
    if (biller.name.toUpperCase() === $('settlement-biller').value) lines.push(`${reference},${billAmount},Paid`);
  }
  $('csv').value = lines.join('\n');
  say(`Payments of ${customer.name} in the file: ${lines.length - 1}`);
});
onClick('reconcile', async () => {
  const { results } = await actions.compare($('settlement-biller').value, $('csv').value);
  table($('reconcile-result'), results, {
    Result: (r) => element('span', r.resultType, r.resultType === 'Matched' ? 'good' : 'bad'), Details: (r) => r.description,
  });
});

// ---------- Billers ----------

const MODES = {
  normal: 'Works normally', refuse: 'Refuses the payment', slow: 'Answers after 12 seconds', broken: 'Answers with something wrong', down: 'Does not answer',
};
const TOPUPNET_MODES = { fail: 'Says “failed” later', silent: 'Never sends the result', repeat: 'Sends the result twice' };

async function showBillers() {
  const billers = await Promise.all(Object.keys(BILLERS).map(async (id) => ({ id, ...await send('POST', `/mocks/${id}`, { body: {} }) })));
  table($('modes'), billers, {
    Biller: ({ id }) => BILLERS[id].name,
    Behaviour: ({ id, mode, delayMs }) => {
      const modes = { ...MODES, ...(id === 'topupnet' && TOPUPNET_MODES) };
      const select = element('select');
      select.setAttribute('aria-label', BILLERS[id].name);
      for (const [name, title] of Object.entries(modes)) select.add(new Option(title, name));
      select.value = delayMs >= 12_000 ? 'slow' : mode;
      select.addEventListener('change', () => setBiller(id, select.value).then(
        () => say(`${BILLERS[id].name}: ${modes[select.value]}`),
        (error) => say(error.message, 'bad'),
      ));
      return select;
    },
  });
}
onClick('all-normal', async () => {
  await allNormal();
  await showBillers();
  say('All billers work normally.');
});

// ---------- Start ----------

async function showHealth() {
  const answer = await fetch('/api/health/ready').then((response) => response.json()).catch(() => ({}));
  const ready = answer.status === 'ready';
  $('health').textContent = ready ? 'PayLink is ready' : 'PayLink is not ready';
  $('health').className = ready ? 'good' : 'bad';
}
chooseBiller();
setInterval(showHealth, 10_000);
await openTab(sessionStorage.getItem('tab') ?? 'checks');
await showHealth();
