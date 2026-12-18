import { Module } from '@nestjs/common';
import { AuthModule } from '../../shared/auth/auth.module.js';
import { EventsModule } from '../../shared/events/events.module.js';
import { AccountsWalletModule } from '../accounts-wallet/index.js';
import { NotificationController } from './adapters/notification.controller.js';
import { NotificationGateway, createNotificationGateway } from './adapters/simulated-channels.js';
import { NotificationRepository } from './adapters/notification.repository.js';
import { NotificationJobs } from './application/notification-jobs.js';
import { NotificationService } from './application/notification.service.js';
import { NotificationSubscriber } from './application/notification.subscriber.js';
import { NOTIFICATION_SETTINGS, loadNotificationSettings } from './domain/notification-settings.js';

/** SMS, push and email after a payment. Listens to events. Owner: Ahmed Ali. */
@Module({
  imports: [AccountsWalletModule, AuthModule, EventsModule],
  controllers: [NotificationController],
  providers: [
    NotificationRepository,
    NotificationService,
    NotificationSubscriber,
    NotificationJobs,
    { provide: NotificationGateway, useFactory: () => createNotificationGateway(process.env) },
    { provide: NOTIFICATION_SETTINGS, useFactory: () => loadNotificationSettings(process.env) },
  ],
  exports: [NotificationService],
})
export class NotificationsModule {}

export { NotificationService };
