import { ApiProperty } from '@nestjs/swagger';

// What these endpoints receive and return. The classes are only used by /docs.

export class ReconciliationResultDto {
  @ApiProperty({ type: String, format: 'uuid', required: false, description: 'Missing in a run that is not final' })
  id;

  @ApiProperty({ type: String, format: 'uuid', required: false, description: 'Missing in a run that is not final' })
  reportId;

  @ApiProperty({ type: String, format: 'uuid', nullable: true })
  paymentId;

  @ApiProperty({ type: String, format: 'uuid', nullable: true })
  settlementRecordId;

  @ApiProperty({ type: String, enum: ['Matched', 'AmountMismatch', 'StatusMismatch', 'AmountAndStatusMismatch', 'MissingSettlementRecord', 'MissingLocalPayment'] })
  resultType;

  @ApiProperty({ type: String })
  description;

  @ApiProperty({ type: String, format: 'date-time', required: false, nullable: true })
  reviewedAt;
}

export class ReconciliationReportDto {
  @ApiProperty({ type: String, format: 'uuid', nullable: true, description: 'Empty for a run that is not final, because it is not saved' })
  id;

  @ApiProperty({ type: String, format: 'uuid' })
  billerId;

  @ApiProperty({ type: String, example: '2026-12-18' })
  reportDate;

  @ApiProperty({ type: String, format: 'date-time' })
  generatedAt;

  @ApiProperty({ type: [ReconciliationResultDto] })
  results;
}

export class ReconciliationRunDto extends ReconciliationReportDto {
  @ApiProperty({ type: Boolean, required: false, description: 'Only shown, as false, for a run that is not final' })
  isFinalSettlement;
}

export class ReconciliationSummaryDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id;

  @ApiProperty({ type: String, format: 'uuid' })
  billerId;

  @ApiProperty({ type: String, example: '2026-12-18' })
  reportDate;

  @ApiProperty({ type: String, format: 'date-time' })
  generatedAt;

  @ApiProperty({ type: Number, example: 12 })
  totalResults;

  @ApiProperty({ type: Number, example: 11 })
  matchedCount;

  @ApiProperty({ type: Number, example: 1 })
  discrepancyCount;
}
