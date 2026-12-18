import { Logger } from '@nestjs/common';
import { EVENT_TYPE } from '../contracts/events.js';

const KNOWN_TYPES = new Set(Object.values(EVENT_TYPE));

export function assertEventEnvelope(event) {
  const valid = event
    && typeof event === 'object'
    && typeof event.eventId === 'string'
    && event.eventId.length > 0
    && KNOWN_TYPES.has(event.type)
    && event.version === 1
    && typeof event.occurredAt === 'string'
    && !Number.isNaN(Date.parse(event.occurredAt))
    && event.payload
    && typeof event.payload === 'object'
    && !Array.isArray(event.payload);
  if (!valid) throw new TypeError('Invalid event envelope');
}

/**
 * In-process Observer hub. Subscribers receive a copy-safe event and one failing
 * subscriber never stops the others or the publisher.
 */
export class EventBus {
  logger = new Logger('EventBus');
  subscriptions = new Map();
  pending = new Set();

  subscribe(type, handler) {
    if (!KNOWN_TYPES.has(type)) throw new TypeError(`Unknown event type: ${type}`);
    if (typeof handler !== 'function') throw new TypeError('An event handler must be a function');
    let handlers = this.subscriptions.get(type);
    if (!handlers) {
      handlers = new Set();
      this.subscriptions.set(type, handlers);
    }
    handlers.add(handler);
    return () => {
      handlers.delete(handler);
      if (handlers.size === 0) this.subscriptions.delete(type);
    };
  }

  /** Returns how many subscribers handled the event without failing. */
  async publish(event) {
    assertEventEnvelope(event);
    const task = this.#dispatch(event);
    this.pending.add(task);
    try {
      return await task;
    } finally {
      this.pending.delete(task);
    }
  }

  async #dispatch(event) {
    const handlers = [...(this.subscriptions.get(event.type) ?? [])];
    const results = await Promise.allSettled(handlers.map((handler) => Promise.resolve().then(() => handler(event))));
    results.forEach((result) => {
      if (result.status === 'rejected') {
        const reason = result.reason;
        this.logger.error(`Subscriber failed for ${event.type}`, reason?.stack ?? String(reason));
      }
    });
    return results.filter((result) => result.status === 'fulfilled').length;
  }

  /** Waits for publishes that were started in the background, such as after-commit events. */
  async whenIdle() {
    while (this.pending.size > 0) {
      await Promise.allSettled([...this.pending]);
    }
  }

  beforeApplicationShutdown() {
    return this.whenIdle();
  }
}
