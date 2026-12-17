import { Module } from '@nestjs/common';
import { EventsModule } from '../../shared/events/events.module.js';
import { NotificationGateway, createNotificationGateway } from './adapters/simulated-channels.js';
import { NotificationRepository } from './adapters/notification.repository.js';
import { NotificationService } from './application/notification.service.js';
import { NotificationSubscriber } from './application/notification.subscriber.js';
import { NOTIFICATION_SETTINGS, loadNotificationSettings } from './domain/notification-settings.js';
import { AccountsModule } from '../accounts-wallet/accounts.module.js';

/** SMS, push and email after a payment. Listens to events. Owner: Ahmed Ali. */
@Module({
  imports: [AccountsModule, EventsModule],
  providers: [
    NotificationRepository,
    NotificationService,
    NotificationSubscriber,
    { provide: NotificationGateway, useFactory: () => createNotificationGateway(process.env) },
    { provide: NOTIFICATION_SETTINGS, useFactory: () => loadNotificationSettings(process.env) },
  ],
})
export class NotificationsModule {}
