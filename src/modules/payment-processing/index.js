import { Module } from '@nestjs/common';
import {
  FakeAccountsPort, FakeCatalogPort, FakeEventPublisher, FakeFeesPort, FakeFraudPort, FakeWalletPort,
} from '../../shared/contracts/fakes.js';
import {
  ACCOUNTS_PORT, CATALOG_PORT, EVENT_PUBLISHER, FEES_PORT, FRAUD_PORT, PAYMENT_OUTCOME_PORT, PAYMENT_QUERY_PORT, WALLET_PORT,
} from '../../shared/contracts/ports.js';
import { BillerIntegrationModule } from '../biller-integration/index.js';
import { NotificationsModule } from '../notifications/index.js';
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
  imports: [BillerIntegrationModule, NotificationsModule],
  controllers: [InquiryController, PaymentController],
  providers: [
    CreatePaymentService,
    InquiryService,
    InquiryRepository,
    PaymentDispatcher,
    PaymentJobs,
    PaymentOutcomeService,
    PaymentRepository,
    { provide: PAYMENT_OUTCOME_PORT, useExisting: PaymentOutcomeService },
    { provide: PAYMENT_QUERY_PORT, useClass: PaymentQueryService },
    // Fakes until Hamza's modules and Ahmed Ali's events are merged. #66 replaces them.
    { provide: ACCOUNTS_PORT, useFactory: () => new FakeAccountsPort() },
    { provide: WALLET_PORT, useFactory: () => new FakeWalletPort() },
    { provide: EVENT_PUBLISHER, useFactory: () => new FakeEventPublisher() },
    { provide: FRAUD_PORT, useFactory: () => new FakeFraudPort() },
    { provide: CATALOG_PORT, useFactory: () => new FakeCatalogPort() },
    { provide: FEES_PORT, useFactory: () => new FakeFeesPort() },
  ],
  exports: [PAYMENT_OUTCOME_PORT, PAYMENT_QUERY_PORT],
})
export class PaymentProcessingModule {}
