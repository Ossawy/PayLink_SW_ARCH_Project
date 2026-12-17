import { BadRequestException, Bind, Controller, Dependencies, Get, Query, UseGuards } from '@nestjs/common';
import { AuthenticationGuard, Roles, RolesGuard } from '../../../shared/auth/guards.js';
import { isUuid, Role } from '../../../shared/auth/tokens.js';
import { NotificationService } from '../application/notification.service.js';

const STATUSES = new Set(['Pending', 'Delivered', 'Undelivered']);
const CHANNELS = new Set(['SMS', 'Email', 'Push']);
const FILTERS = new Set(['status', 'channel', 'paymentId', 'limit']);

function parseFilters(query) {
  const { status, channel, paymentId, limit = '50' } = query;
  const invalid = Object.keys(query).some((key) => !FILTERS.has(key))
    || (status !== undefined && !STATUSES.has(status))
    || (channel !== undefined && !CHANNELS.has(channel))
    || (paymentId !== undefined && !isUuid(paymentId))
    || typeof limit !== 'string' || !/^(?:[1-9]\d?|100)$/.test(limit);
  if (invalid) throw new BadRequestException('Invalid notification filters or limit');
  return { status: status ?? null, channel: channel ?? null, paymentId: paymentId ?? null, limit: Number(limit) };
}

@Controller('support/notifications')
@UseGuards(AuthenticationGuard, RolesGuard)
@Roles(Role.Support)
@Dependencies(NotificationService)
export class NotificationController {
  constructor(notifications) {
    this.notifications = notifications;
  }

  @Get()
  @Bind(Query())
  list(query) {
    return this.notifications.list(parseFilters(query));
  }
}
