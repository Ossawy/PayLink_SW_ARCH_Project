import { Logger } from '@nestjs/common';
import amqplib from 'amqplib';
import { EVENT_EXCHANGE, EVENT_TYPE } from '../contracts/events.js';

export const DLX_EXCHANGE = 'paylink.events.dlx';

export const QUEUES = Object.freeze({
  NOTIFICATIONS: 'paylink.notifications',
  RECONCILIATION: 'paylink.reconciliation',
  PAYMENT_OUTCOMES: 'paylink.payment-outcomes',
  DEAD_LETTER: 'paylink.events.dlq',
});

const QUEUE_BINDINGS = [
  { queue: QUEUES.NOTIFICATIONS, keys: [EVENT_TYPE.PAYMENT_COMPLETED, EVENT_TYPE.PAYMENT_FAILED] },
  { queue: QUEUES.RECONCILIATION, keys: [EVENT_TYPE.RECONCILIATION_REQUESTED] },
  { queue: QUEUES.PAYMENT_OUTCOMES, keys: [EVENT_TYPE.RECONCILIATION_OUTCOME_FOUND] },
];

/**
 * RabbitMQ broker adapter with durable topic exchange, publisher confirms,
 * bounded consumer retries, dead-letter queue routing, and automatic reconnect.
 */
export class RabbitMqBroker {
  logger = new Logger('RabbitMqBroker');

  constructor({
    url = process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672',
    prefetch = 10,
    maxConsumerAttempts = 3,
    reconnectDelayMs = 1_000,
    maxReconnectDelayMs = 10_000,
  } = {}) {
    this.url = url;
    this.prefetch = prefetch;
    this.maxConsumerAttempts = maxConsumerAttempts;
    this.reconnectDelayMs = reconnectDelayMs;
    this.maxReconnectDelayMs = maxReconnectDelayMs;
    this.connection = null;
    this.publishChannel = null;
    this.consumeChannels = new Set();
    this.subscriptions = new Set();
    this.reconnectTimer = null;
    this.reconnectAttempt = 0;
    this.closing = false;
  }

  async connect() {
    if (this.connection && this.publishChannel) return;
    const connection = await amqplib.connect(this.url);
    connection.on('error', (error) => {
      if (!this.closing) this.logger.warn(`RabbitMQ connection error: ${error.message}`);
    });
    connection.on('close', () => {
      this.connection = null;
      this.publishChannel = null;
      this.consumeChannels.clear();
      if (!this.closing && this.subscriptions.size > 0) {
        this.#scheduleReconnect();
      }
    });

    const channel = await connection.createConfirmChannel();
    await this.#assertTopology(channel);

    this.connection = connection;
    this.publishChannel = channel;
    this.reconnectAttempt = 0;
  }

  #scheduleReconnect() {
    if (this.closing || this.reconnectTimer) return;
    const delay = Math.min(this.reconnectDelayMs * (2 ** this.reconnectAttempt), this.maxReconnectDelayMs);
    this.reconnectAttempt += 1;
    this.logger.warn(`RabbitMQ connection closed; reconnecting consumers in ${delay}ms`);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.#reconnectConsumers().catch((error) => {
        this.logger.warn(`RabbitMQ reconnect failed: ${error?.message ?? String(error)}`);
        this.#scheduleReconnect();
      });
    }, delay);
    this.reconnectTimer.unref();
  }

  async #reconnectConsumers() {
    if (this.closing) return;
    await this.connect();
    for (const subscription of [...this.subscriptions]) {
      await this.#attachConsumer(subscription);
    }
    this.logger.log(`Reconnected ${this.subscriptions.size} RabbitMQ consumer(s)`);
  }

  async #assertTopology(channel) {
    await channel.assertExchange(EVENT_EXCHANGE, 'topic', { durable: true });
    await channel.assertExchange(DLX_EXCHANGE, 'topic', { durable: true });
    await channel.assertQueue(QUEUES.DEAD_LETTER, { durable: true });
    await channel.bindQueue(QUEUES.DEAD_LETTER, DLX_EXCHANGE, '#');

    for (const { queue, keys } of QUEUE_BINDINGS) {
      await channel.assertQueue(queue, {
        durable: true,
        arguments: { 'x-dead-letter-exchange': DLX_EXCHANGE },
      });
      for (const key of keys) {
        await channel.bindQueue(queue, EVENT_EXCHANGE, key);
      }
    }
  }

  /** Publishes a persistent mandatory event and waits for broker confirmation before resolving. */
  async publish(event) {
    await this.connect();
    const channel = this.publishChannel;
    const payload = Buffer.from(JSON.stringify(event), 'utf8');
    let unroutable = null;
    const onReturn = (returned) => {
      if (returned?.properties?.messageId === event.eventId) {
        unroutable = returned;
      }
    };
    channel.on('return', onReturn);
    try {
      const published = channel.publish(EVENT_EXCHANGE, event.type, payload, {
        persistent: true,
        mandatory: true,
        contentType: 'application/json',
        messageId: event.eventId,
        type: event.type,
        headers: {
          schemaVersion: event.version,
          correlationId: event.eventId,
        },
      });
      if (!published) {
        await new Promise((resolve) => channel.once('drain', resolve));
      }
      await channel.waitForConfirms();
      if (unroutable) {
        const reason = unroutable.fields?.replyText ?? 'NO_ROUTE';
        throw new Error(`Unroutable event ${event.type} (${event.eventId}): ${reason}`);
      }
    } finally {
      channel.removeListener('return', onReturn);
    }
  }

  /**
   * Consumes messages from a durable queue with bounded prefetch, ack-after-commit,
   * bounded retries, and dead-lettering on exhausted or malformed messages.
   */
  async consume(queue, handler) {
    await this.connect();
    const subscription = { queue, handler, channel: null, consumerTag: null };
    this.subscriptions.add(subscription);
    await this.#attachConsumer(subscription);

    return async () => {
      this.subscriptions.delete(subscription);
      if (subscription.channel) {
        this.consumeChannels.delete(subscription.channel);
        try {
          if (subscription.consumerTag) await subscription.channel.cancel(subscription.consumerTag);
          await subscription.channel.close();
        } catch {
          // Channel may already be closed during broker disconnect.
        }
        subscription.channel = null;
        subscription.consumerTag = null;
      }
    };
  }

  async #attachConsumer(subscription) {
    const channel = await this.connection.createConfirmChannel();
    await channel.prefetch(this.prefetch);
    this.consumeChannels.add(channel);
    const { consumerTag } = await channel.consume(subscription.queue, async (message) => {
      if (!message) return;
      await this.#handleDelivery(channel, subscription.queue, message, subscription.handler);
    });
    subscription.channel = channel;
    subscription.consumerTag = consumerTag;
  }

  async #publishRetry(channel, queue, message, nextAttempt) {
    let unroutable = null;
    const onReturn = (returned) => {
      if (returned?.fields?.routingKey === queue) {
        unroutable = returned;
      }
    };
    channel.on('return', onReturn);
    try {
      const published = channel.sendToQueue(queue, message.content, {
        ...message.properties,
        persistent: true,
        mandatory: true,
        headers: {
          ...message.properties.headers,
          'x-paylink-attempts': nextAttempt,
        },
      });
      if (!published) {
        await new Promise((resolve) => channel.once('drain', resolve));
      }
      await channel.waitForConfirms();
      if (unroutable) {
        const reason = unroutable.fields?.replyText ?? 'NO_ROUTE';
        throw new Error(`Unroutable retry for ${queue}: ${reason}`);
      }
    } finally {
      channel.removeListener('return', onReturn);
    }
  }

  async #handleDelivery(channel, queue, message, handler) {
    let event;
    try {
      event = JSON.parse(message.content.toString('utf8'));
    } catch {
      this.logger.warn(`Invalid JSON message on ${queue}; routing to dead-letter queue`);
      channel.nack(message, false, false);
      return;
    }

    const attempts = Number(message.properties.headers?.['x-paylink-attempts'] ?? 1);
    try {
      await handler(event);
      channel.ack(message);
    } catch (error) {
      if (attempts < this.maxConsumerAttempts) {
        this.logger.warn(`Retrying ${event?.type ?? queue} attempt ${attempts + 1}/${this.maxConsumerAttempts}: ${error.message}`);
        try {
          await this.#publishRetry(channel, queue, message, attempts + 1);
          channel.ack(message);
        } catch (retryError) {
          this.logger.error(
            `Failed to confirm retry publish for ${event?.type ?? queue}; leaving delivery unacknowledged`,
            retryError?.stack ?? String(retryError),
          );
        }
      } else {
        this.logger.error(`Exhausted retries for ${event?.type ?? queue}; routing to DLQ`, error?.stack ?? String(error));
        channel.nack(message, false, false);
      }
    }
  }

  async close() {
    this.closing = true;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    this.subscriptions.clear();
    for (const channel of [...this.consumeChannels]) {
      try {
        await channel.close();
      } catch {
        // Ignore already-closed channels.
      }
    }
    this.consumeChannels.clear();
    if (this.publishChannel) {
      try {
        await this.publishChannel.close();
      } catch {
        // Ignore already-closed channel.
      }
      this.publishChannel = null;
    }
    if (this.connection) {
      try {
        await this.connection.close();
      } catch {
        // Ignore already-closed connection.
      }
      this.connection = null;
    }
  }
}
