import { Dependencies, Logger } from '@nestjs/common';
import {
  RECONCILIATION_SETTINGS,
  cairoDateString,
  isNightlyRunDue,
  loadReconciliationSettings,
} from '../domain/cairo-schedule.js';
import { ReconciliationService } from './reconciliation.service.js';

/**
 * Nightly Cairo-time reconciliation scheduler.
 * Controlled by RECONCILIATION_SCHEDULER_ENABLED so #72 can disable it in the API
 * and run it exclusively inside the worker process without duplicate schedules.
 */
@Dependencies(ReconciliationService, RECONCILIATION_SETTINGS)
export class ReconciliationScheduler {
  logger = new Logger('ReconciliationScheduler');
  lastRunDate = null;

  constructor(reconciliation, settings = loadReconciliationSettings(), now = () => new Date()) {
    this.reconciliation = reconciliation;
    this.settings = settings;
    this.now = now;
  }

  onApplicationBootstrap() {
    if (!this.settings.enabled) return;
    this.timer = setInterval(() => {
      this.running ??= this.#scheduledTick().finally(() => { this.running = null; });
    }, this.settings.pollIntervalMs);
    this.timer.unref();
  }

  async beforeApplicationShutdown() {
    clearInterval(this.timer);
    await this.running;
  }

  async #scheduledTick() {
    try {
      await this.tick();
    } catch (error) {
      this.logger.error('Nightly reconciliation tick failed', error?.stack ?? String(error));
    }
  }

  async tick(now = this.now()) {
    const targetDate = isNightlyRunDue(now, {
      hour: this.settings.hour,
      minute: this.settings.minute,
      lastRunDate: this.lastRunDate,
    });
    if (!targetDate) return null;

    const currentCairoDay = cairoDateString(now);
    const reports = await this.reconciliation.runNightly(targetDate, now);
    this.lastRunDate = currentCairoDay;
    return reports;
  }
}
