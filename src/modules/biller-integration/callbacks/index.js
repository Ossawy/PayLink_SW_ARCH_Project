import { Module } from '@nestjs/common';
import { AuthModule } from '../../../shared/auth/auth.module.js';
import { BillerCatalogModule } from '../../biller-catalog/index.js';
import { PaymentProcessingModule } from '../../payment-processing/index.js';
import { BillerIntegrationModule } from '../index.js';
import { NetCoBatchController } from '../netco/netco-batch.controller.js';
import { NetCoBatchService } from '../netco/netco-batch.service.js';
import { CallbackRepository } from './callback.repository.js';
import { TopUpNetCallbackController } from './callback.controller.js';
import { TopUpNetCallbackService } from './callback.service.js';

/**
 * Receives asynchronous biller results: signed TopUpNet callbacks and
 * NetCo daily CSV batch export/result administration endpoints.
 */
@Module({
  imports: [AuthModule, PaymentProcessingModule, BillerCatalogModule, BillerIntegrationModule],
  controllers: [TopUpNetCallbackController, NetCoBatchController],
  providers: [CallbackRepository, TopUpNetCallbackService, NetCoBatchService],
})
export class CallbacksModule {}

export { NetCoBatchController, NetCoBatchService, TopUpNetCallbackController, TopUpNetCallbackService };
