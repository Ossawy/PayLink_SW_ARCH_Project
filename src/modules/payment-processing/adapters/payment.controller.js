import { Bind, Controller, Dependencies, Get, Headers, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiHeader, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import { AuthenticationGuard, CurrentUser, Roles, RolesGuard } from '../../../shared/auth/guards.js';
import { Role } from '../../../shared/auth/tokens.js';
import { validBody } from '../../../shared/errors/valid-body.js';
import { CreatePaymentService } from '../application/create-payment.service.js';
import { PaymentQueryService } from '../application/payment-query.service.js';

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
@UseGuards(AuthenticationGuard, RolesGuard)
@Dependencies(CreatePaymentService, PaymentQueryService)
export class PaymentController {
  constructor(payments, paymentQueries) {
    this.payments = payments;
    this.paymentQueries = paymentQueries;
  }

  @Post('payments')
  @ApiHeader({ name: 'Idempotency-Key', required: true, description: 'Reuse the same key when retrying a payment.' })
  @Roles(Role.Customer)
  @ApiBody({ type: CreatePaymentDto })
  @Bind(CurrentUser(), Headers('idempotency-key'), validBody(CreatePaymentDto))
  pay(customer, idempotencyKey, { inquiryId }) {
    return this.payments.create({ user: customer, customerId: customer.id, inquiryId, idempotencyKey });
  }

  // The agent asks for the bill with POST /inquiries first, then pays it here for the customer.
  @Post('agent/payments')
  @ApiHeader({ name: 'Idempotency-Key', required: true, description: 'Reuse the same key when retrying a payment.' })
  @Roles(Role.Agent)
  @ApiBody({ type: CreateAgentPaymentDto })
  @Bind(CurrentUser(), Headers('idempotency-key'), validBody(CreateAgentPaymentDto))
  payForCustomer(agent, idempotencyKey, { inquiryId, customerId }) {
    return this.payments.create({ user: agent, customerId, inquiryId, idempotencyKey });
  }

  @Get('payments/:reference')
  @Roles(Role.Customer, Role.Agent)
  @Bind(CurrentUser(), Param('reference'))
  status(user, reference) {
    return this.paymentQueries.getStatus(reference, user);
  }
}
