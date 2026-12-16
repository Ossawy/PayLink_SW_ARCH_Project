import { Bind, Controller, Dependencies, Headers, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiHeader, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import { validBody } from '../../../shared/errors/valid-body.js';
import { CreatePaymentService } from '../application/create-payment.service.js';
import { requireRole } from './require-role.js';

export class CreatePaymentDto {
  @ApiProperty({ type: String, format: 'uuid' })
  @IsUUID()
  inquiryId;
}

export class CreateAgentPaymentDto extends CreatePaymentDto {
  @ApiProperty({ type: String, format: 'uuid', description: 'The customer whose wallet pays' })
  @IsUUID()
  customerId;
}

@ApiTags('Payments')
@ApiBearerAuth()
@ApiHeader({ name: 'Idempotency-Key', required: true, description: 'A new value for each payment. Repeat it to retry safely.' })
@Controller()
@Dependencies(CreatePaymentService)
export class PaymentController {
  constructor(payments) {
    this.payments = payments;
  }

  @Post('payments')
  @ApiBody({ type: CreatePaymentDto })
  @Bind(Req(), Headers('idempotency-key'), validBody(CreatePaymentDto))
  pay(request, idempotencyKey, { inquiryId }) {
    const customer = requireRole(request, 'Customer');
    return this.payments.create({ user: customer, customerId: customer.id, inquiryId, idempotencyKey });
  }

  // The agent asks for the bill with POST /inquiries first, then pays it here for the customer.
  @Post('agent/payments')
  @ApiBody({ type: CreateAgentPaymentDto })
  @Bind(Req(), Headers('idempotency-key'), validBody(CreateAgentPaymentDto))
  payForCustomer(request, idempotencyKey, { inquiryId, customerId }) {
    const agent = requireRole(request, 'Agent');
    return this.payments.create({ user: agent, customerId, inquiryId, idempotencyKey });
  }
}
