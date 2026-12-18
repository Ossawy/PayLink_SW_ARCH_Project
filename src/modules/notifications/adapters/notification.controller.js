import { BadRequestException, Bind, Controller, Dependencies, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthenticationGuard, Roles, RolesGuard } from '../../../shared/auth/guards.js';
import { isUuid, Role } from '../../../shared/auth/tokens.js';
import { NotificationService } from '../application/notification.service.js';
import { ApiErrors } from '../../../shared/errors/api-error.dto.js';
import { NotificationDto } from './responses.js';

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

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('support/notifications')
@UseGuards(AuthenticationGuard, RolesGuard)
@Roles(Role.Support)
@Dependencies(NotificationService)
export class NotificationController {
  constructor(notifications) {
    this.notifications = notifications;
  }

  @Get()
  @ApiQuery({ name: 'status', enum: [...STATUSES], required: false })
  @ApiQuery({ name: 'channel', enum: [...CHANNELS], required: false })
  @ApiQuery({ name: 'paymentId', type: String, required: false, format: 'uuid' })
  @ApiQuery({ name: 'limit', type: String, required: false, example: '50', description: '1 to 100' })
  @ApiOkResponse({ type: [NotificationDto] })
  @ApiErrors(400, 401, 403)
  @Bind(Query())
  list(query) {
    return this.notifications.list(parseFilters(query));
  }
}
