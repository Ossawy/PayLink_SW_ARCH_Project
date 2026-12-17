import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { setTimeout as pause } from 'node:timers/promises';
import { preparePayments } from './prepare.js';
import { loadDatabaseUrl, verifyPayments } from './verify.js';

const RATE = 100;
const SECONDS = 60;
const TOTAL = RATE * SECONDS;

async function pay(url, { token, inquiryId }) {
  const start = performance.now();
  try {
    const response = await fetch(new URL('/payments', url), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, 'Idempotency-Key': randomUUID() },
      body: JSON.stringify({ inquiryId }), signal: AbortSignal.timeout(15_000), redirect: 'error',
    });
    const result = await response.json();
    return { elapsed: performance.now() - start, outcome: response.ok ? result.status ?? 'missing-status' : `HTTP ${response.status}` };
  } catch (error) {
    return { elapsed: performance.now() - start, outcome: error.name };
  }
}

async function run() {
  const serviceId = process.argv[2];
  if (!serviceId) throw new Error('Usage: node test/load/payments.js <ElectroCo-service-id>');
  const url = new URL(process.env.PAYLINK_API_URL ?? 'http://127.0.0.1:3000');
  if (!['http:', 'https:'].includes(url.protocol) || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) {
    throw new Error('Use a disposable PayLink stack over HTTP or HTTPS on loopback.');
  }
  const databaseUrl = loadDatabaseUrl(process.env.PAYLINK_LOAD_DATABASE_URL);
  const jobs = await preparePayments(url, serviceId);
  if (jobs.length !== TOTAL || jobs.some((job) => !job.token || !job.inquiryId)
    || new Set(jobs.map((job) => job.inquiryId)).size !== TOTAL) {
    throw new Error(`Expected ${TOTAL} distinct inquiries with bearer tokens.`);
  }
  const start = performance.now();
  const requests = [];
  for (const [index, job] of jobs.entries()) {
    const wait = start + index * 1000 / RATE - performance.now();
    if (wait > 0) await pause(wait);
    requests.push(pay(url, job));
  }
  const outcomes = await Promise.all(requests);
  const duration = (performance.now() - start) / 1000;
  const counts = new Map();
  const latencies = outcomes.map(({ elapsed, outcome }) => {
    counts.set(outcome, (counts.get(outcome) ?? 0) + 1);
    return elapsed;
  }).sort((first, second) => first - second);
  console.log(JSON.stringify({
    requested: TOTAL, durationSeconds: duration, outcomes: Object.fromEntries(counts),
    completedPerSecond: (counts.get('Completed') ?? 0) / duration,
    p95Milliseconds: latencies[Math.ceil(latencies.length * 0.95) - 1],
    slowestMilliseconds: latencies.at(-1),
  }, null, 2));
  if (databaseUrl) {
    const correctness = await verifyPayments(databaseUrl, jobs.map(({ inquiryId }) => inquiryId));
    console.log(JSON.stringify({ correctness }, null, 2));
    if (!correctness.passed) process.exitCode = 1;
  }
}

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
