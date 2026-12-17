import { Module } from '@nestjs/common';
import { NotificationGateway, createNotificationGateway } from './adapters/simulated-channels.js';
import { NotificationRepository } from './adapters/notification.repository.js';
import { NotificationService } from './application/notification.service.js';
import { NOTIFICATION_SETTINGS, loadNotificationSettings } from './domain/notification-settings.js';
import { AccountsModule } from '../accounts-wallet/accounts.module.js';

/** SMS, push and email after a payment. Listens to events. Owner: Ahmed Ali. */
@Module({
  imports: [AccountsModule],
  providers: [
    NotificationRepository,
    NotificationService,
    { provide: NotificationGateway, useFactory: () => createNotificationGateway(process.env) },
    { provide: NOTIFICATION_SETTINGS, useFactory: () => loadNotificationSettings(process.env) },
  ],
  exports: [NotificationService],
})
export class NotificationsModule {}
