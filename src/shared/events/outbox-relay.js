import { randomUUID } from 'node:crypto';
import { Dependencies, Logger } from '@nestjs/common';
import { TransactionRunner } from '../database/transaction-runner.js';
import { assertEventEnvelope } from './event-bus.js';
import { OutboxRepository } from './outbox.repository.js';
import { RabbitMqBroker } from './rabbitmq.broker.js';

export const OUTBOX_SETTINGS = 'OutboxSettings';

export function loadOutboxSettings(environment = process.env) {
  const transport = (environment.EVENT_TRANSPORT ?? 'in-process').trim().toLowerCase();
  return Object.freeze({
    transport: transport === 'rabbitmq' ? 'rabbitmq' : 'in-process',
    pollIntervalMs: Number(environment.OUTBOX_POLL_MS ?? '1000'),
    batchSize: Number(environment.OUTBOX_BATCH_SIZE ?? '20'),
    leaseMs: Number(environment.OUTBOX_LEASE_MS ?? '30000'),
    retryDelayMs: Number(environment.OUTBOX_RETRY_DELAY_MS ?? '5000'),
    maxRetryDelayMs: Number(environment.OUTBOX_MAX_RETRY_DELAY_MS ?? '30000'),
  });
}

/**
 * Relays committed outbox_events rows to RabbitMQ with SKIP LOCKED leases,
 * publisher confirms, bounded retries, and graceful shutdown.
 */
@Dependencies(OutboxRepository, TransactionRunner, RabbitMqBroker, OUTBOX_SETTINGS)
export class OutboxRelay {
  logger = new Logger('OutboxRelay');

  constructor(outbox, transactions, broker, settings = loadOutboxSettings()) {
    this.outbox = outbox;
    this.transactions = transactions;
    this.broker = broker;
    this.settings = {
      transport: 'rabbitmq',
      pollIntervalMs: 1_000,
      batchSize: 20,
      leaseMs: 30_000,
      retryDelayMs: 5_000,
      maxRetryDelayMs: 30_000,
      ...settings,
    };
  }

  onApplicationBootstrap() {
    if (this.settings.transport !== 'rabbitmq') return;
    this.timer = setInterval(() => {
      this.running ??= this.#scheduledRun().finally(() => { this.running = null; });
    }, this.settings.pollIntervalMs);
    this.timer.unref();
  }

  async beforeApplicationShutdown() {
    clearInterval(this.timer);
    await this.running;
    await this.broker?.close?.();
  }

  async #scheduledRun() {
    try {
      await this.runOnce();
    } catch (error) {
      this.logger.warn(`Outbox relay cycle failed: ${error?.message ?? String(error)}`);
    }
  }

  async runOnce(now = new Date()) {
    const claimToken = randomUUID();
    const leaseUntil = new Date(now.getTime() + this.settings.leaseMs);
    const batch = await this.transactions.run((tx) => this.outbox.claimBatch(tx, {
      limit: this.settings.batchSize,
      claimToken,
      leaseUntil,
      now,
    }));

    let publishedCount = 0;
    for (const row of batch) {
      let event;
      try {
        event = typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload;
        assertEventEnvelope(event);
      } catch (error) {
        // Only a permanently malformed event moves to NeedsReview.
        await this.transactions.run((tx) => this.outbox.markNeedsReview(tx, {
          id: row.id,
          claimToken,
          error: error?.message ?? String(error),
        }));
        continue;
      }

      try {
        await this.broker.publish(event);
        await this.transactions.run((tx) => this.outbox.markProcessed(tx, {
          id: row.id,
          claimToken,
          now,
        }));
        publishedCount += 1;
      } catch (error) {
        // Transient broker outages keep the row Pending with capped backoff until RabbitMQ returns.
        const backoffMs = Math.min(this.settings.retryDelayMs * row.attemptCount, this.settings.maxRetryDelayMs);
        const nextAvailableAt = new Date(now.getTime() + backoffMs);
        await this.transactions.run((tx) => this.outbox.releaseForRetry(tx, {
          id: row.id,
          claimToken,
          nextAvailableAt,
          error: error?.message ?? String(error),
        }));
      }
    }

    return publishedCount;
  }
}
