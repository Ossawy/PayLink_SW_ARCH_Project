import { ApiProperty } from '@nestjs/swagger';

// What these endpoints receive and return. The classes are only used by /docs.

export class LimitRuleDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id;

  @ApiProperty({ type: String, example: 'baseline-v1' })
  version;

  @ApiProperty({ type: String, enum: ['Basic', 'Verified'] })
  verification_level;

  @ApiProperty({ type: String, example: '5000.00' })
  daily_limit;

  @ApiProperty({ type: String, example: '5.00' })
  minimum_amount;

  @ApiProperty({ type: String, example: '10000.00' })
  maximum_amount;

  @ApiProperty({ type: String, format: 'date-time' })
  effective_from;

  @ApiProperty({ type: String, format: 'date-time', nullable: true, description: 'Empty while the rule is in use' })
  effective_to;
}

export class ReplaceLimitRuleDto {
  @ApiProperty({ type: String, example: '5000.00' })
  dailyLimit;

  @ApiProperty({ type: String, example: '5.00' })
  minimumAmount;

  @ApiProperty({ type: String, example: '10000.00' })
  maximumAmount;

  @ApiProperty({ type: String, example: 'New limits from the bank', description: '1 to 500 characters, saved in the audit log' })
  reason;
}
