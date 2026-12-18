import { ApiProperty } from '@nestjs/swagger';

// What these endpoints receive and return. The classes are only used by /docs.

export class NotificationDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id;

  @ApiProperty({ type: String, format: 'uuid' })
  paymentId;

  @ApiProperty({ type: String, example: 'PL-A58D0470DCDC2C54' })
  paymentReference;

  @ApiProperty({ type: String, format: 'uuid' })
  recipientId;

  @ApiProperty({ type: String, enum: ['PaymentCompleted', 'PaymentFailed'] })
  eventType;

  @ApiProperty({ type: String, enum: ['SMS', 'Email', 'Push'] })
  channel;

  @ApiProperty({ type: String, nullable: true, example: '+201000000000' })
  destinationRef;

  @ApiProperty({ type: String, example: 'payment_completed_sms' })
  templateKey;

  @ApiProperty({ type: String, nullable: true, example: 'Payment completed' })
  renderedSubject;

  @ApiProperty({ type: String })
  messageContent;

  @ApiProperty({ type: String, enum: ['Pending', 'Delivered', 'Undelivered'] })
  status;

  @ApiProperty({ type: Number, example: 0 })
  retryCount;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  firstAttemptAt;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  nextRetryAt;

  @ApiProperty({ type: String, nullable: true })
  lastErrorCode;

  @ApiProperty({ type: String, nullable: true })
  lastErrorMessage;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  deliveredAt;
}
