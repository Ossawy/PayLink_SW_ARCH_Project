import { Bind, Controller, Dependencies, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiCreatedResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MinLength } from 'class-validator';
import { AuthenticationGuard, Roles, RolesGuard } from '../../../shared/auth/guards.js';
import { Role } from '../../../shared/auth/tokens.js';
import { validBody } from '../../../shared/errors/valid-body.js';
import { NetCoBatchService } from './netco-batch.service.js';
import { ApiErrors } from '../../../shared/errors/api-error.dto.js';
import { NetCoBatchDto, NetCoBatchResultDto } from './responses.js';

export class ExportNetCoBatchDto {
  @ApiProperty({ type: String, example: '2026-12-18' })
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date;
}

export class ProcessNetCoResultDto {
  @ApiProperty({ type: String })
  @IsString()
  @MinLength(1)
  resultCsv;

  @ApiProperty({ type: String, required: false, example: 'netco-result-2026-12-19.csv' })
  @IsOptional()
  @IsString()
  sourceReference;
}

@ApiTags('NetCo Batches')
@ApiBearerAuth()
@Controller('admin/netco/batches')
@UseGuards(AuthenticationGuard, RolesGuard)
@Dependencies(NetCoBatchService)
export class NetCoBatchController {
  constructor(batchService) {
    this.batchService = batchService;
  }

  @Post('export')
  @ApiCreatedResponse({ type: NetCoBatchDto })
  @ApiErrors(400, 401, 403)
  @Roles(Role.Administrator)
  @ApiBody({ type: ExportNetCoBatchDto })
  @Bind(validBody(ExportNetCoBatchDto))
  exportBatch(dto) {
    return this.batchService.exportDailyBatch(dto.date);
  }

  @Post('results')
  @ApiCreatedResponse({ type: NetCoBatchResultDto })
  @ApiErrors(400, 401, 403)
  @Roles(Role.Administrator)
  @ApiBody({ type: ProcessNetCoResultDto })
  @Bind(validBody(ProcessNetCoResultDto))
  processResults(dto) {
    return this.batchService.processResultCsv(dto.resultCsv, {
      sourceReference: dto.sourceReference ?? 'netco-result.csv',
    });
  }
}
