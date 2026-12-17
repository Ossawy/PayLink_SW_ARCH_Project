import { Dependencies, Logger } from '@nestjs/common';
import { ACCOUNTS_PORT } from '../../../shared/contracts/ports.js';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { NotificationGateway } from '../adapters/simulated-channels.js';
import { NotificationRepository } from '../adapters/notification.repository.js';
import {
  CHANNEL, PAYMENT_OUTCOME_CHANNELS, notificationEventType, renderNotification,
} from '../domain/templates.js';
import { NOTIFICATION_SETTINGS, loadNotificationSettings } from '../domain/notification-settings.js';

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

  constructor(accounts, gateway, notifications, transactions, settings = loadNotificationSettings()) {
    this.accounts = accounts;
    this.gateway = gateway;
    this.notifications = notifications;
    this.transactions = transactions;
    this.settings = settings;
  }

  /** Handles the payment.completed and payment.failed events. Other events are ignored. */
  async handlePaymentEvent(event) {
    const eventType = notificationEventType(event?.type);
    if (!eventType) return { created: 0 };
    const payload = event.payload;
    const contact = await this.accounts.getContact(payload.customerId);
    const rows = [];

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

    for (const notification of saved) await this.#attempt(notification);
    return { created: saved.length };
  }

  async #attempt(notification) {
    const now = new Date();
    try {
      await this.gateway.send(notification.channel, {
        notificationId: notification.id,
        destinationRef: notification.destinationRef,
        subject: notification.renderedSubject,
        content: notification.messageContent,
      });
      await this.transactions.run((tx) => this.notifications.markDelivered(tx, notification.id, { now }));
    } catch (error) {
      const details = failureDetails(error);
      this.logger.warn(`Delivery failed for ${notification.channel} notification ${notification.id}: ${details.message}`);
      await this.transactions.run((tx) => this.notifications.markAttemptFailed(tx, notification.id, { now, ...details }));
    }
  }
}
