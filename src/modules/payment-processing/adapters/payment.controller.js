import { Bind, Controller, Dependencies, Get, Headers, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiHeader, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import { AuthenticationGuard } from '../../../shared/auth/guards.js';
import { validBody } from '../../../shared/errors/valid-body.js';
import { CreatePaymentService } from '../application/create-payment.service.js';
import { PaymentQueryService } from '../application/payment-query.service.js';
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
@Controller()
@UseGuards(AuthenticationGuard)
@Dependencies(CreatePaymentService, PaymentQueryService)
export class PaymentController {
  constructor(payments, paymentQueries) {
    this.payments = payments;
    this.paymentQueries = paymentQueries;
  }

  @Post('payments')
  @ApiHeader({ name: 'Idempotency-Key', required: true, description: 'Reuse the same key when retrying a payment.' })
  @ApiBody({ type: CreatePaymentDto })
  @Bind(Req(), Headers('idempotency-key'), validBody(CreatePaymentDto))
  pay(request, idempotencyKey, { inquiryId }) {
    const customer = requireRole(request, 'Customer');
    return this.payments.create({ user: customer, customerId: customer.id, inquiryId, idempotencyKey });
  }

  // The agent asks for the bill with POST /inquiries first, then pays it here for the customer.
  @Post('agent/payments')
  @ApiHeader({ name: 'Idempotency-Key', required: true, description: 'Reuse the same key when retrying a payment.' })
  @ApiBody({ type: CreateAgentPaymentDto })
  @Bind(Req(), Headers('idempotency-key'), validBody(CreateAgentPaymentDto))
  payForCustomer(request, idempotencyKey, { inquiryId, customerId }) {
    const agent = requireRole(request, 'Agent');
    return this.payments.create({ user: agent, customerId, inquiryId, idempotencyKey });
  }

  @Get('payments/:reference')
  @Bind(Req(), Param('reference'))
  status(request, reference) {
    const actor = requireRole(request, 'Customer', 'Agent');
    return this.paymentQueries.getStatus(reference, actor);
  }
}
