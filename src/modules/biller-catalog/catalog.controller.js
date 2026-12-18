import { BadRequestException, Bind, Controller, Dependencies, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { isUuid } from '../../shared/auth/tokens.js';
import { CatalogService } from './catalog.service.js';
import { ApiErrors } from '../../shared/errors/api-error.dto.js';
import { BillerDetailsDto, BillerDto } from './responses.js';

@ApiTags('Billers')
@Controller('billers')
@Dependencies(CatalogService)
export class CatalogController {
  constructor(catalog) {
    this.catalog = catalog;
  }

  @Get()
  @ApiOkResponse({ type: [BillerDto], description: 'The billers that customers can use' })
  list() {
    return this.catalog.list();
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOkResponse({ type: BillerDetailsDto })
  @ApiErrors(400, 404)
  @Bind(Param('id'))
  details(id) {
    if (!isUuid(id)) throw new BadRequestException('Invalid biller ID.');
    return this.catalog.details(id);
  }
}
