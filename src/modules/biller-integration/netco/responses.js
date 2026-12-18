import { ApiProperty } from '@nestjs/swagger';

// What these endpoints receive and return. The classes are only used by /docs.

export class NetCoBatchDto {
  @ApiProperty({ type: String, example: 'netco-payments-2026-12-18.csv' })
  fileName;

  @ApiProperty({ type: String })
  filePath;

  @ApiProperty({ type: Number, example: 3 })
  count;

  @ApiProperty({ type: String, description: 'paymentReference,accountReference,billAmount' })
  csv;

  @ApiProperty({ type: Boolean, description: 'The batch of this day was exported before' })
  alreadyExisted;
}

export class NetCoMismatchDto {
  @ApiProperty({ type: String, enum: ['PAYMENT_NOT_FOUND', 'BILLER_MISMATCH', 'AMOUNT_MISMATCH'] })
  reason;

  @ApiProperty({ type: String, example: 'PL-A58D0470DCDC2C54' })
  paymentReference;

  @ApiProperty({ type: String })
  sourceReference;

  @ApiProperty({ type: String, format: 'date-time' })
  recordedAt;

  @ApiProperty({ type: String, format: 'uuid', required: false })
  billerId;

  @ApiProperty({ type: String, required: false, nullable: true })
  actualAdapterCode;

  @ApiProperty({ type: String, required: false, example: '250.00' })
  expectedBillAmount;

  @ApiProperty({ type: String, required: false, example: '205.00' })
  reportedBillAmount;
}

export class NetCoBatchResultDto {
  @ApiProperty({ type: Number, example: 3 })
  total;

  @ApiProperty({ type: Number, example: 2 })
  applied;

  @ApiProperty({ type: [NetCoMismatchDto] })
  mismatches;
}
