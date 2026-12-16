import { BadRequestException, Bind, Controller, Dependencies, Get, Query, UseGuards } from '@nestjs/common';
import { AuthenticationGuard, Roles, RolesGuard } from '../../shared/auth/guards.js';
import { isUuid, Role } from '../../shared/auth/tokens.js';
import { AuditService } from './audit.service.js';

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

@Controller('admin/audit-logs')
@UseGuards(AuthenticationGuard, RolesGuard)
@Roles(Role.Administrator)
@Dependencies(AuditService)
export class AuditController {
  constructor(audit) {
    this.audit = audit;
  }

  @Get()
  @Bind(Query())
  search(query) {
    return this.audit.search(parseFilters(query));
  }
}
