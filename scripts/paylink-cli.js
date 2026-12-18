const commands = new Map([
  ['register', ['POST', '/auth/register', ([identifier, phoneNumber]) => ({ identifier, phoneNumber, password: process.env.PAYLINK_PASSWORD })]],
  ['login', ['POST', '/auth/login', ([identifier]) => ({ identifier, password: process.env.PAYLINK_PASSWORD })]],
  ['balance', ['GET', '/wallet']],
  ['top-up', ['POST', '/wallet/top-ups', ([amount]) => ({ amount })]],
  ['inquire', ['POST', '/inquiries', ([serviceId, inputs, amount]) => ({ serviceId, inputs: JSON.parse(inputs), amount })]],
  ['pay', ['POST', '/payments', ([inquiryId]) => ({ inquiryId })]],
  ['status', ['GET', ([reference]) => `/payments/${encodeURIComponent(reference)}`]],
]);

const HELP = `Usage: node scripts/paylink-cli.js <command> [arguments]
  register <identifier> [phone-number], login <identifier>  read password from PAYLINK_PASSWORD
  (PayLink sends an SMS only to customers with a phone number)
  balance
  top-up <decimal-amount>
  inquire <service-id> '<JSON inputs>' [decimal-amount]
  pay <inquiry-id>
  status <payment-reference>
Set PAYLINK_TOKEN to the access token for protected routes.
Set PAYLINK_API_URL for a different API. It defaults to http://127.0.0.1:3000.
Set PAYLINK_REQUEST_KEY to a new key per payment or deposit. Reuse it for retries.
Login prints the access token, so keep its output private.`;

async function run([command, ...args]) {
  if (!command || command === '--help') {
    console.log(HELP);
    return;
  }
  const entry = commands.get(command);
  if (!entry) throw new Error(`Unknown command: ${command}. Use --help.`);
  const [method, route, body] = entry;
  const headers = { 'Content-Type': 'application/json' };
  if (process.env.PAYLINK_TOKEN) headers.Authorization = `Bearer ${process.env.PAYLINK_TOKEN}`;
  if (['pay', 'top-up'].includes(command)) {
    if (!process.env.PAYLINK_REQUEST_KEY) throw new Error('Set PAYLINK_REQUEST_KEY before submitting a payment or deposit.');
    headers['Idempotency-Key'] = process.env.PAYLINK_REQUEST_KEY;
  }
  const base = new URL(process.env.PAYLINK_API_URL ?? 'http://127.0.0.1:3000');
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname);
  if (base.protocol !== 'https:' && !(base.protocol === 'http:' && local)) {
    throw new Error('Use HTTPS or a loopback HTTP API.');
  }
  const response = await fetch(new URL(typeof route === 'function' ? route(args) : route, base), {
    method, headers, body: body ? JSON.stringify(body(args)) : undefined, signal: AbortSignal.timeout(30_000), redirect: 'error',
  });
  const output = await response.text();
  if (!response.ok) throw new Error(`HTTP ${response.status} ${output}`);
  console.log(output);
}

run(process.argv.slice(2)).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
