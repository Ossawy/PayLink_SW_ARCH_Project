import { BadRequestException, Bind, Body, Controller, Dependencies, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticationGuard, CurrentUser, Roles, RolesGuard } from '../../shared/auth/guards.js';
import { isUuid, Role } from '../../shared/auth/tokens.js';
import { CatalogAdminService } from './catalog-admin.service.js';

function targetId(id) {
  if (!isUuid(id)) throw new BadRequestException('Invalid catalog ID.');
  return id;
}

@ApiTags('Biller administration')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(AuthenticationGuard, RolesGuard)
@Roles(Role.Administrator)
@Dependencies(CatalogAdminService)
export class CatalogAdminController {
  constructor(catalog) {
    this.catalog = catalog;
  }

  @Post('billers')
  @Bind(Body(), CurrentUser())
  addBiller(body, actor) {
    return this.catalog.saveBiller(null, body, actor);
  }

  @Patch('billers/:id')
  @Bind(Param('id'), Body(), CurrentUser())
  changeBiller(id, body, actor) {
    return this.catalog.saveBiller(targetId(id), body, actor);
  }

  @Post('billers/:id/services')
  @Bind(Param('id'), Body(), CurrentUser())
  addService(id, body, actor) {
    return this.catalog.saveService({ billerId: targetId(id), changes: body, actor });
  }

  @Patch('services/:id')
  @Bind(Param('id'), Body(), CurrentUser())
  changeService(id, body, actor) {
    return this.catalog.saveService({ id: targetId(id), changes: body, actor });
  }
}
