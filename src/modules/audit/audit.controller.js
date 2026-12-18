import { BadRequestException, Bind, Controller, Dependencies, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthenticationGuard, Roles, RolesGuard } from '../../shared/auth/guards.js';
import { isUuid, Role } from '../../shared/auth/tokens.js';
import { AuditService } from './audit.service.js';
import { ApiErrors } from '../../shared/errors/api-error.dto.js';
import { AuditLogDto } from './responses.js';

function parseFilters(query) {
  const { actorId, action, limit = '50' } = query;
  if (Object.keys(query).some((key) => !['actorId', 'action', 'limit'].includes(key))
    || (actorId !== undefined && !isUuid(actorId))
    || (action !== undefined && (typeof action !== 'string' || !/^[A-Za-z][A-Za-z0-9_-]{0,99}$/.test(action)))
    || typeof limit !== 'string' || !/^(?:[1-9]\d?|100)$/.test(limit)) {
    throw new BadRequestException('Invalid audit filters or limit');
  }
  return { actorId: actorId ?? null, action: action ?? null, limit: Number(limit) };
}

@ApiTags('Audit')
@ApiBearerAuth()
@Controller('admin/audit-logs')
@UseGuards(AuthenticationGuard, RolesGuard)
@Roles(Role.Administrator)
@Dependencies(AuditService)
export class AuditController {
  constructor(audit) {
    this.audit = audit;
  }

  @Get()
  @ApiQuery({ name: 'actorId', type: String, required: false, format: 'uuid' })
  @ApiQuery({ name: 'action', type: String, required: false, example: 'FeeRuleUpdated' })
  @ApiQuery({ name: 'limit', type: String, required: false, example: '50', description: '1 to 100' })
  @ApiOkResponse({ type: [AuditLogDto], description: 'The newest first' })
  @ApiErrors(400, 401, 403)
  @Bind(Query())
  search(query) {
    return this.audit.search(parseFilters(query));
  }
}
