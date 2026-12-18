import { ApiProperty } from '@nestjs/swagger';

// What these endpoints receive and return. The classes are only used by /docs.

export class AuditLogDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id;

  @ApiProperty({ type: String, format: 'uuid', nullable: true })
  actorId;

  @ApiProperty({ type: String, example: 'Administrator' })
  actorType;

  @ApiProperty({ type: String, nullable: true, description: 'The job that did it, when it was not a person' })
  systemActor;

  @ApiProperty({ type: String, example: 'FeeRuleUpdated' })
  action;

  @ApiProperty({ type: String, example: 'FeeRule' })
  entityType;

  @ApiProperty({ type: String })
  entityReference;

  @ApiProperty({ type: String, nullable: true })
  reason;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt;
}
