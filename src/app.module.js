import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { AccountsWalletModule } from './modules/accounts-wallet/index.js';
import { AuditModule } from './modules/audit/index.js';
import { BillerCatalogModule } from './modules/biller-catalog/index.js';
import { CallbacksModule } from './modules/biller-integration/callbacks/index.js';
import { BillerIntegrationModule } from './modules/biller-integration/index.js';
import { FeesCommissionsModule } from './modules/fees-commissions/index.js';
import { FraudChecksModule } from './modules/fraud-checks/index.js';
import { NotificationsModule } from './modules/notifications/index.js';
import { PaymentProcessingModule } from './modules/payment-processing/index.js';
import { ReconciliationModule } from './modules/reconciliation/index.js';

// Every module is already listed. Add your controllers and providers in your own module folder.
@Module({
  imports: [
    AccountsWalletModule,
    AuditModule,
    BillerCatalogModule,
    BillerIntegrationModule,
    CallbacksModule,
    FeesCommissionsModule,
    FraudChecksModule,
    NotificationsModule,
    PaymentProcessingModule,
    ReconciliationModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
