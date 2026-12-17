import { Module } from '@nestjs/common';
import { AuthModule } from '../../shared/auth/auth.module.js';
import { FakeEventPublisher } from '../../shared/contracts/fakes.js';
import { EVENT_PUBLISHER, PAYMENT_OUTCOME_PORT, PAYMENT_QUERY_PORT } from '../../shared/contracts/ports.js';
import { AccountsWalletModule } from '../accounts-wallet/index.js';
import { BillerCatalogModule } from '../biller-catalog/index.js';
import { BillerIntegrationModule } from '../biller-integration/index.js';
import { FeesCommissionsModule } from '../fees-commissions/index.js';
import { FraudChecksModule } from '../fraud-checks/index.js';
import { InquiryController } from './adapters/inquiry.controller.js';
import { InquiryRepository } from './adapters/inquiry.repository.js';
import { PaymentController } from './adapters/payment.controller.js';
import { PaymentRepository } from './adapters/payment.repository.js';
import { CreatePaymentService } from './application/create-payment.service.js';
import { InquiryService } from './application/inquiry.service.js';
import { PaymentDispatcher } from './application/payment-dispatcher.js';
import { PaymentJobs } from './application/payment-jobs.js';
import { PaymentOutcomeService } from './application/payment-outcome.service.js';
import { PaymentQueryService } from './application/payment-query.service.js';

/** Inquiries and payments. Provides PAYMENT_OUTCOME_PORT and PAYMENT_QUERY_PORT. Owner: Beshoy. */
@Module({
  imports: [
    AuthModule, AccountsWalletModule, BillerCatalogModule, BillerIntegrationModule, FeesCommissionsModule, FraudChecksModule,
  ],
  controllers: [InquiryController, PaymentController],
  providers: [
    CreatePaymentService,
    InquiryService,
    InquiryRepository,
    PaymentDispatcher,
    PaymentJobs,
    PaymentOutcomeService,
    PaymentQueryService,
    PaymentRepository,
    { provide: PAYMENT_OUTCOME_PORT, useExisting: PaymentOutcomeService },
    { provide: PAYMENT_QUERY_PORT, useExisting: PaymentQueryService },
    // The durable event publisher is delivered by #72.
    { provide: EVENT_PUBLISHER, useFactory: () => new FakeEventPublisher() },
  ],
  exports: [PAYMENT_OUTCOME_PORT, PAYMENT_QUERY_PORT],
})
export class PaymentProcessingModule {}
