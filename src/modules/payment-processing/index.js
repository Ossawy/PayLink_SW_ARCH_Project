import { Module } from '@nestjs/common';
import { PAYMENT_QUERY_PORT } from '../../shared/contracts/ports.js';
import { PaymentRepository } from './adapters/payment.repository.js';
import { PaymentQueryService } from './application/payment-query.service.js';

/** Inquiries and payments. Provides PAYMENT_OUTCOME_PORT and PAYMENT_QUERY_PORT. Owner: Beshoy. */
@Module({
  providers: [PaymentRepository, { provide: PAYMENT_QUERY_PORT, useClass: PaymentQueryService }],
  exports: [PAYMENT_QUERY_PORT],
})
export class PaymentProcessingModule {}
