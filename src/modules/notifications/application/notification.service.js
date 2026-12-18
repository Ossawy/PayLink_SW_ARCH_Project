import { Dependencies, Logger } from '@nestjs/common';
import { ACCOUNTS_PORT } from '../../../shared/contracts/ports.js';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { NotificationGateway } from '../adapters/simulated-channels.js';
import { NotificationRepository } from '../adapters/notification.repository.js';
import {
  CHANNEL, PAYMENT_OUTCOME_CHANNELS, notificationEventType, renderNotification,
} from '../domain/templates.js';
import {
  CLAIM_LEASE_MS, NOTIFICATION_SETTINGS, loadNotificationSettings,
} from '../domain/notification-settings.js';
import { initialFailurePlan, retryFailurePlan } from '../domain/retry-policy.js';

function failureDetails(error) {
  const code = typeof error?.code === 'string' && error.code ? error.code.slice(0, 100) : 'DELIVERY_FAILED';
  const message = typeof error?.message === 'string' && error.message ? error.message : 'Notification delivery failed.';
  return { code, message };
}

function destinationFor(channel, contact, recipientId) {
  if (channel === CHANNEL.SMS) return contact?.phoneNumber ?? null;
  if (channel === CHANNEL.EMAIL) return contact?.email ?? null;
  return contact?.phoneNumber ?? contact?.email ?? recipientId;
}

/**
 * Reacts to final payment outcome events. Messages are saved before any provider is
 * called, so a provider failure cannot undo the payment, and retries survive a restart.
 */
@Dependencies(ACCOUNTS_PORT, NotificationGateway, NotificationRepository, TransactionRunner, NOTIFICATION_SETTINGS)
export class NotificationService {
  logger = new Logger('NotificationService');

  constructor(accounts, gateway, notifications, transactions, settings = loadNotificationSettings(), now = () => new Date()) {
    this.accounts = accounts;
    this.gateway = gateway;
    this.notifications = notifications;
    this.transactions = transactions;
    this.settings = settings;
    this.now = now;
  }

  /** Handles the payment.completed and payment.failed events. Other events are ignored. */
  async handlePaymentEvent(event) {
    const eventType = notificationEventType(event?.type);
    if (!eventType) return { created: 0 };
    const payload = event.payload;
    const contact = await this.accounts.getContact(payload.customerId);
    const rows = [];
    const now = this.now();

    for (const channel of PAYMENT_OUTCOME_CHANNELS) {
      const destinationRef = destinationFor(channel, contact, payload.customerId);
      if (!destinationRef) continue;
      const rendered = renderNotification({ eventType, channel, payload });
      rows.push({
        paymentId: payload.paymentId,
        recipientId: payload.customerId,
        eventType,
        channel,
        destinationRef,
        templateKey: rendered.templateKey,
        renderedSubject: rendered.renderedSubject,
        messageContent: rendered.messageContent,
        nextRetryAt: now,
      });
    }

    const saved = await this.transactions.run(async (tx) => {
      const inserted = [];
      for (const row of rows) {
        const notification = await this.notifications.insertPending(tx, row);
        if (notification) inserted.push(notification);
      }
      return inserted;
    });

    const leaseUntil = new Date(now.getTime() + CLAIM_LEASE_MS);
    for (const notification of saved) {
      const claimed = await this.transactions.run(
        (tx) => this.notifications.claimDue(tx, now, leaseUntil, notification.id),
      );
      if (claimed) await this.#attempt(claimed, now);
    }
    return { created: saved.length };
  }

  /** Called by the scheduled retry job for one due notification. */
  attemptRetry(notification, now = this.now()) {
    return this.#attempt(notification, now);
  }

  list(filters) {
    return this.transactions.run((tx) => this.notifications.list(tx, filters));
  }

  async #attempt(notification, now) {
    const initial = notification.firstAttemptAt == null;
    const retryCount = notification.retryCount ?? 0;
    try {
      await this.gateway.send(notification.channel, {
        notificationId: notification.id,
        destinationRef: notification.destinationRef,
        subject: notification.renderedSubject,
        content: notification.messageContent,
      });
      const deliveredRetryCount = initial ? 0 : retryCount + 1;
      await this.transactions.run((tx) => this.notifications.markDelivered(tx, notification.id, {
        now, retryCount: deliveredRetryCount,
      }));
      return true;
    } catch (error) {
      await this.#saveFailure(notification, { retryCount, initial, now, error });
      return false;
    }
  }

  async #saveFailure(notification, { retryCount, initial, now, error }) {
    const details = failureDetails(error);
    const delaysMs = this.settings.retryDelaysMs;
    const plan = initial
      ? initialFailurePlan({ delaysMs, now })
      : retryFailurePlan({ retryCount, delaysMs, now });
    this.logger.warn(`Delivery failed for ${notification.channel} notification ${notification.id}: ${details.message}`);
    try {
      await this.transactions.run((tx) => this.notifications.recordFailure(tx, notification.id, {
        now, ...plan, ...details,
      }));
    } catch (recordError) {
      this.logger.error(`Could not save failed delivery for notification ${notification.id}`, recordError.stack);
    }
  }
}
