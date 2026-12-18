import { BadRequestException, Bind, Body, Controller, Dependencies, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiCreatedResponse, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { AuthenticationGuard, CurrentUser, Roles, RolesGuard } from '../../shared/auth/guards.js';
import { isUuid, Role } from '../../shared/auth/tokens.js';
import { CatalogAdminService } from './catalog-admin.service.js';
import { ApiErrors } from '../../shared/errors/api-error.dto.js';
import { BillerDto, ChangeBillerDto, ChangeServiceDto, NewBillerDto, NewServiceDto, SavedServiceDto } from './responses.js';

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
  @ApiBody({ type: NewBillerDto })
  @ApiCreatedResponse({ type: BillerDto })
  @ApiErrors(400, 401, 403, 409)
  @Bind(Body(), CurrentUser())
  addBiller(body, actor) {
    return this.catalog.saveBiller(null, body, actor);
  }

  @Patch('billers/:id')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiBody({ type: ChangeBillerDto, description: 'Send the reason and only the fields that change' })
  @ApiOkResponse({ type: BillerDto })
  @ApiErrors(400, 401, 403, 404, 409)
  @Bind(Param('id'), Body(), CurrentUser())
  changeBiller(id, body, actor) {
    return this.catalog.saveBiller(targetId(id), body, actor);
  }

  @Post('billers/:id/services')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiBody({ type: NewServiceDto })
  @ApiCreatedResponse({ type: SavedServiceDto })
  @ApiErrors(400, 401, 403, 404, 409)
  @Bind(Param('id'), Body(), CurrentUser())
  addService(id, body, actor) {
    return this.catalog.saveService({ billerId: targetId(id), changes: body, actor });
  }

  @Patch('services/:id')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiBody({ type: ChangeServiceDto, description: 'Send the reason and only the fields that change' })
  @ApiOkResponse({ type: SavedServiceDto })
  @ApiErrors(400, 401, 403, 404, 409)
  @Bind(Param('id'), Body(), CurrentUser())
  changeService(id, body, actor) {
    return this.catalog.saveService({ id: targetId(id), changes: body, actor });
  }
}
