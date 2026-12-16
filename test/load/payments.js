import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { setTimeout as pause } from 'node:timers/promises';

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
  const manifest = process.argv[2];
  if (!manifest) throw new Error('Usage: node test/load/payments.js <local-manifest.json>');
  const url = new URL(process.env.PAYLINK_API_URL ?? 'http://127.0.0.1:3000');
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) throw new Error('Use a disposable loopback PayLink stack.');
  const jobs = JSON.parse(readFileSync(manifest, 'utf8'));
  if (!Array.isArray(jobs) || jobs.length < TOTAL) throw new Error(`The manifest must contain at least ${TOTAL} prepared inquiries.`);
  const selected = jobs.slice(0, TOTAL);
  if (selected.some((job) => !job?.token || !job?.inquiryId)
    || new Set(selected.map((job) => job.inquiryId)).size !== TOTAL) {
    throw new Error('Every job needs a bearer token and a distinct inquiry ID.');
  }
  if (new Set(selected.map((job) => job.token)).size < TOTAL / 5) throw new Error('Use at least 1,200 funded customers.');
  const start = performance.now();
  const requests = [];
  for (const [index, job] of selected.entries()) {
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
}

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
