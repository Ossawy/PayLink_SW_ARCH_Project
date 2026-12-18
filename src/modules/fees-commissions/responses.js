import { ApiProperty } from '@nestjs/swagger';

// What these endpoints receive and return. The classes are only used by /docs.

export class FeeRuleDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id;

  @ApiProperty({ type: String, format: 'uuid' })
  category_id;

  @ApiProperty({ type: String, example: 'baseline-v1' })
  version;

  @ApiProperty({ type: String, enum: ['Fixed', 'Percentage', 'Tiered', 'Zero'] })
  strategy_type;

  @ApiProperty({ type: Object, example: { fee: '2.50' } })
  configured_values;

  @ApiProperty({ type: String, format: 'date-time' })
  effective_from;

  @ApiProperty({ type: String, format: 'date-time', nullable: true, description: 'Empty while the rule is in use' })
  effective_to;
}

export class ReplaceFeeRuleDto {
  @ApiProperty({ type: String, enum: ['Fixed', 'Percentage', 'Tiered', 'Zero'] })
  strategy;

  @ApiProperty({ type: Object, example: { fee: '2.50' }, description: 'Fixed: fee. Percentage: rate, minimumFee. Tiered: threshold, atOrBelowFee, aboveFee. Zero: empty.' })
  values;

  @ApiProperty({ type: String, example: 'New prices for 2027', description: '1 to 500 characters, saved in the audit log' })
  reason;
}

export class PromotionDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id;

  @ApiProperty({ type: String, format: 'uuid' })
  biller_id;

  @ApiProperty({ type: String, format: 'date-time' })
  start_at;

  @ApiProperty({ type: String, format: 'date-time' })
  end_at;

  @ApiProperty({ type: Boolean })
  active;
}

export class CreatePromotionDto {
  @ApiProperty({ type: String, format: 'uuid' })
  billerId;

  @ApiProperty({ type: String, format: 'date-time' })
  startAt;

  @ApiProperty({ type: String, format: 'date-time' })
  endAt;

  @ApiProperty({ type: String, example: 'Free fees in January', description: '1 to 500 characters, saved in the audit log' })
  reason;
}
