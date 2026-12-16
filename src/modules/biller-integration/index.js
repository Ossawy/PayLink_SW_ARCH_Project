import { Module } from '@nestjs/common';
import { AquaCoAdapter, AquaCoModule } from './aquaco/index.js';
import { BillerGatewayFactory } from './core/biller-gateway.factory.js';
import { ElectroCoAdapter, ElectroCoModule } from './electroco/index.js';
import { TopUpNetAdapter, TopUpNetModule } from './topupnet/index.js';

/** Connects PayLink to the billers. Other modules ask BillerGatewayFactory for an adapter. */
@Module({
  imports: [ElectroCoModule, AquaCoModule, TopUpNetModule],
  providers: [{
    provide: BillerGatewayFactory,
    inject: [ElectroCoAdapter, AquaCoAdapter, TopUpNetAdapter],
    useFactory: (...adapters) => new BillerGatewayFactory(adapters),
  }],
  exports: [BillerGatewayFactory],
})
export class BillerIntegrationModule {}

export { BillerGatewayFactory };
