import { Dependencies, Logger } from '@nestjs/common';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { NotificationRepository } from '../adapters/notification.repository.js';
import { CLAIM_LEASE_MS, NOTIFICATION_SETTINGS, loadNotificationSettings } from '../domain/notification-settings.js';
import { NotificationService } from './notification.service.js';

/** Delivers due notification retries. Saved next_retry_at values survive a restart. */
@Dependencies(NotificationRepository, TransactionRunner, NotificationService, NOTIFICATION_SETTINGS)
export class NotificationJobs {
  logger = new Logger('NotificationJobs');

  constructor(notifications, transactions, service, settings = loadNotificationSettings(), now = () => new Date()) {
    this.notifications = notifications;
    this.transactions = transactions;
    this.service = service;
    this.settings = settings;
    this.now = now;
  }

  onApplicationBootstrap() {
    this.timer = setInterval(() => {
      this.running ??= this.#scheduledRun().finally(() => { this.running = null; });
    }, this.settings.jobsIntervalMs ?? 5_000);
    this.timer.unref();
  }

  async beforeApplicationShutdown() {
    clearInterval(this.timer);
    await this.running;
  }

  async #scheduledRun() {
    try {
      await this.run();
    } catch (error) {
      this.logger.error('Could not run notification retries', error?.stack ?? String(error));
    }
  }

  async run(now = this.now()) {
    let notification = await this.#claim(now);
    while (notification) {
      try {
        await this.service.attemptRetry(notification, now);
      } catch (error) {
        this.logger.error(`Could not retry notification ${notification.id}`, error?.stack ?? String(error));
      }
      notification = await this.#claim(now);
    }
  }

  #claim(now) {
    const leaseUntil = new Date(now.getTime() + CLAIM_LEASE_MS);
    return this.transactions.run((tx) => this.notifications.claimDue(tx, now, leaseUntil));
  }
}
