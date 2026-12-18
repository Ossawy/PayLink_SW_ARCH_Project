import { Module } from '@nestjs/common';
import { PaymentProcessingModule } from '../../payment-processing/index.js';
import { CallbackRepository } from './callback.repository.js';
import { TopUpNetCallbackService } from './callback.service.js';
import { TopUpNetCallbackController } from './callback.controller.js';

/** Receives signed TopUpNet callbacks and passes the first valid result to Payment Processing. */
@Module({
  imports: [PaymentProcessingModule],
  controllers: [TopUpNetCallbackController],
  providers: [CallbackRepository, TopUpNetCallbackService],
})
export class CallbacksModule {}

export { TopUpNetCallbackController, TopUpNetCallbackService };
