import { ApiProperty } from '@nestjs/swagger';
import { PAYMENT_STATUS } from '../../../shared/contracts/data-shapes.js';

// What the payment endpoints return. These classes are only used by /docs.

export class InquiryDto {
  @ApiProperty({ type: String, format: 'uuid' })
  inquiryId;

  @ApiProperty({ type: String, example: '350.00' })
  billAmount;

  @ApiProperty({ type: String, example: '2.50' })
  serviceFee;

  @ApiProperty({ type: String, example: '352.50' })
  totalAmount;

  @ApiProperty({ type: String, required: false, example: 'Mona Ahmed' })
  customerName;
}

export class PaymentDto {
  @ApiProperty({ type: String, example: 'PL-A58D0470DCDC2C54' })
  reference;

  @ApiProperty({ type: String, enum: Object.values(PAYMENT_STATUS) })
  status;

  @ApiProperty({ type: String, format: 'uuid' })
  customerId;

  @ApiProperty({ type: String, format: 'uuid', nullable: true, description: 'Only when an agent paid for the customer' })
  agentId;

  @ApiProperty({ type: String, example: '350.00' })
  billAmount;

  @ApiProperty({ type: String, example: '2.50' })
  serviceFee;

  @ApiProperty({ type: String, example: '352.50' })
  totalAmount;

  @ApiProperty({ type: String, nullable: true, description: 'Why the payment failed, or that it is still processing' })
  reason;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  completedAt;
}

export class PaymentChangeDto {
  @ApiProperty({ type: String, nullable: true })
  previousState;

  @ApiProperty({ type: String })
  newState;

  @ApiProperty({ type: String, nullable: true })
  reason;

  @ApiProperty({ type: String, nullable: true, example: 'BILL_ALREADY_PAID' })
  reasonCode;

  @ApiProperty({ type: String, nullable: true, example: 'This bill is already paid.' })
  customerMessage;

  @ApiProperty({ type: String, nullable: true, example: 'E17' })
  providerErrorCode;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt;
}

export class PaymentBillerDto {
  @ApiProperty({ type: String, format: 'uuid' })
  id;

  @ApiProperty({ type: String, example: 'ElectroCo' })
  name;
}

export class SupportPaymentDto extends PaymentDto {
  @ApiProperty({ type: PaymentBillerDto })
  biller;

  @ApiProperty({ type: [PaymentChangeDto] })
  history;
}
