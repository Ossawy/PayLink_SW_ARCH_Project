import { BadRequestException, Bind, Controller, Dependencies, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { isUuid } from '../../shared/auth/tokens.js';
import { CatalogService } from './catalog.service.js';

@ApiTags('Billers')
@Controller('billers')
@Dependencies(CatalogService)
export class CatalogController {
  constructor(catalog) {
    this.catalog = catalog;
  }

  @Get()
  list() {
    return this.catalog.list();
  }

  @Get(':id')
  @Bind(Param('id'))
  details(id) {
    if (!isUuid(id)) throw new BadRequestException('Invalid biller ID.');
    return this.catalog.details(id);
  }
}
