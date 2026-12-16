import { Module } from '@nestjs/common';
import { FakeCatalogPort, FakeFeesPort } from '../../shared/contracts/fakes.js';
import { CATALOG_PORT, FEES_PORT, PAYMENT_QUERY_PORT } from '../../shared/contracts/ports.js';
import { BillerIntegrationModule } from '../biller-integration/index.js';
import { InquiryController } from './adapters/inquiry.controller.js';
import { InquiryRepository } from './adapters/inquiry.repository.js';
import { PaymentRepository } from './adapters/payment.repository.js';
import { InquiryService } from './application/inquiry.service.js';
import { PaymentQueryService } from './application/payment-query.service.js';

/** Inquiries and payments. Provides PAYMENT_OUTCOME_PORT and PAYMENT_QUERY_PORT. Owner: Beshoy. */
@Module({
  imports: [BillerIntegrationModule],
  controllers: [InquiryController],
  providers: [
    InquiryService,
    InquiryRepository,
    PaymentRepository,
    { provide: PAYMENT_QUERY_PORT, useClass: PaymentQueryService },
    // Fakes until Hamza's modules are merged: catalog #29, fees #31. #66 replaces them.
    { provide: CATALOG_PORT, useFactory: () => new FakeCatalogPort() },
    { provide: FEES_PORT, useFactory: () => new FakeFeesPort() },
  ],
  exports: [PAYMENT_QUERY_PORT],
})
export class PaymentProcessingModule {}
