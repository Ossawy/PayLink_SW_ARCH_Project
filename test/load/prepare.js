import { randomBytes, randomUUID } from 'node:crypto';

const CUSTOMER_COUNT = 1200;
const INQUIRIES_PER_CUSTOMER = 5;
const WORKERS = 6;

async function post(url, route, body, token, key) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (key) headers['Idempotency-Key'] = key;
  const response = await fetch(new URL(route, url), {
    method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(30_000), redirect: 'error',
  });
  if (!response.ok) throw new Error(`${route} returned HTTP ${response.status}`);
  return response.json();
}

async function eachCustomer(task) {
  const results = [];
  let next = 0;
  const workers = Array.from({ length: WORKERS }, async () => {
    while (next < CUSTOMER_COUNT) {
      const index = next++;
      results[index] = await task(index);
    }
  });
  await Promise.all(workers);
  return results;
}

export async function preparePayments(url, serviceId) {
  const prefix = randomUUID();
  const password = randomBytes(24).toString('hex');
  const credentials = (index) => ({ identifier: `load-${prefix}-${index}@example.test`, password });
  await eachCustomer((index) => post(url, '/auth/register', credentials(index)));
  const jobs = await eachCustomer(async (index) => {
    const { accessToken: token } = await post(url, '/auth/login', credentials(index));
    await post(url, '/wallet/top-ups', { amount: '2000.00' }, token, randomUUID());
    const entries = [];
    for (let count = 0; count < INQUIRIES_PER_CUSTOMER; count += 1) {
      const { inquiryId } = await post(url, '/inquiries', { serviceId, inputs: { meterNumber: '12345678' } }, token);
      entries.push({ token, inquiryId });
    }
    return entries;
  });
  console.log(`Prepared ${CUSTOMER_COUNT} customers and ${CUSTOMER_COUNT * INQUIRIES_PER_CUSTOMER} inquiries.`);
  return jobs.flat();
}
