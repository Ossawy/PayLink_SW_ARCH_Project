import {
  BadRequestException, Bind, Controller, Dependencies, Get, Param, Post, Query, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, IsUUID, Matches } from 'class-validator';
import { AuthenticationGuard, CurrentUser, Roles, RolesGuard } from '../../../shared/auth/guards.js';
import { isUuid, Role } from '../../../shared/auth/tokens.js';
import { validBody } from '../../../shared/errors/valid-body.js';
import { ReconciliationService } from '../application/reconciliation.service.js';
import { isValidDateString } from '../domain/cairo-schedule.js';

export class RunReconciliationDto {
  @ApiProperty({ type: String })
  @IsUUID()
  billerId;

  @ApiProperty({ type: String, example: '2026-12-17' })
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  settlementDate;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  settlementCsv;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  sourceReference;

  @ApiProperty({ type: Boolean, required: false, default: true })
  @IsOptional()
  @IsBoolean()
  isFinalSettlement;
}

const REPORT_FILTERS = new Set(['billerId', 'reportDate', 'limit']);

function parseReportFilters(query) {
  const { billerId, reportDate, limit = '50' } = query;
  const invalid = Object.keys(query).some((key) => !REPORT_FILTERS.has(key))
    || (billerId !== undefined && !isUuid(billerId))
    || (reportDate !== undefined && !isValidDateString(reportDate))
    || typeof limit !== 'string' || !/^(?:[1-9]\d?|100)$/.test(limit);
  if (invalid) throw new BadRequestException('Invalid reconciliation report filters or limit');
  return {
    billerId: billerId ?? null,
    reportDate: reportDate ?? null,
    limit: Number(limit),
  };
}

@ApiTags('Reconciliation')
@ApiBearerAuth()
@Controller('admin/reconciliation')
@UseGuards(AuthenticationGuard, RolesGuard)
@Dependencies(ReconciliationService)
export class ReconciliationController {
  constructor(reconciliation) {
    this.reconciliation = reconciliation;
  }

  @Post('runs')
  @Roles(Role.Administrator)
  @ApiBody({ type: RunReconciliationDto })
  @Bind(validBody(RunReconciliationDto), CurrentUser())
  run(dto, actor) {
    return this.reconciliation.runForBiller({
      billerId: dto.billerId,
      settlementDate: dto.settlementDate,
      settlementCsv: dto.settlementCsv,
      sourceReference: dto.sourceReference,
      isFinalSettlement: dto.isFinalSettlement ?? true,
      actor,
    });
  }

  @Get('reports')
  @Roles(Role.Administrator, Role.Support)
  @Bind(Query())
  listReports(query) {
    return this.reconciliation.listReports(parseReportFilters(query));
  }

  @Get('reports/:id')
  @Roles(Role.Administrator, Role.Support)
  @Bind(Param('id'))
  getReport(id) {
    if (!isUuid(id)) throw new BadRequestException('Invalid reconciliation report ID');
    return this.reconciliation.getReport(id);
  }
}
