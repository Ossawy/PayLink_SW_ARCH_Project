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
  } = {}) {
    this.url = url;
    this.prefetch = prefetch;
    this.maxConsumerAttempts = maxConsumerAttempts;
    this.connection = null;
    this.publishChannel = null;
    this.consumeChannels = new Set();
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
    });

    const channel = await connection.createConfirmChannel();
    await this.#assertTopology(channel);

    this.connection = connection;
    this.publishChannel = channel;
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

  /** Publishes a persistent event and waits for broker confirmation before resolving. */
  async publish(event) {
    await this.connect();
    const payload = Buffer.from(JSON.stringify(event), 'utf8');
    const published = this.publishChannel.publish(EVENT_EXCHANGE, event.type, payload, {
      persistent: true,
      contentType: 'application/json',
      messageId: event.eventId,
      type: event.type,
      headers: {
        schemaVersion: event.version,
        correlationId: event.eventId,
      },
    });
    if (!published) {
      await new Promise((resolve) => this.publishChannel.once('drain', resolve));
    }
    await this.publishChannel.waitForConfirms();
  }

  /**
   * Consumes messages from a durable queue with bounded prefetch, ack-after-commit,
   * bounded retries, and dead-lettering on exhausted or malformed messages.
   */
  async consume(queue, handler) {
    await this.connect();
    const channel = await this.connection.createChannel();
    await channel.prefetch(this.prefetch);
    this.consumeChannels.add(channel);

    const { consumerTag } = await channel.consume(queue, async (message) => {
      if (!message) return;
      await this.#handleDelivery(channel, queue, message, handler);
    });

    return async () => {
      this.consumeChannels.delete(channel);
      try {
        await channel.cancel(consumerTag);
        await channel.close();
      } catch {
        // Channel may already be closed during broker disconnect.
      }
    };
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
        channel.sendToQueue(queue, message.content, {
          ...message.properties,
          persistent: true,
          headers: {
            ...message.properties.headers,
            'x-paylink-attempts': attempts + 1,
          },
        });
        channel.ack(message);
      } else {
        this.logger.error(`Exhausted retries for ${event?.type ?? queue}; routing to DLQ`, error?.stack ?? String(error));
        channel.nack(message, false, false);
      }
    }
  }

  async close() {
    this.closing = true;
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
