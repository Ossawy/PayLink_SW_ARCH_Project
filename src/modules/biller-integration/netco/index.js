import { Module } from '@nestjs/common';
import { NetCoBatchService } from './netco-batch.service.js';
import { NetCoAdapter } from './netco.adapter.js';

/** NetCo daily CSV batch integration. Owner: Ahmed Ali. */
@Module({
  providers: [{ provide: NetCoAdapter, useFactory: () => new NetCoAdapter() }],
  exports: [NetCoAdapter],
})
export class NetCoModule {}

export { NetCoAdapter, NetCoBatchService };
