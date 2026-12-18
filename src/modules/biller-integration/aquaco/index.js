import { Module } from '@nestjs/common';
import { AquaCoAdapter } from './aquaco.adapter.js';

function createAdapter() {
  return new AquaCoAdapter({
    url: process.env.AQUACO_URL ?? 'http://localhost:4002',
    timeoutMs: Number(process.env.BILLER_TIMEOUT_MS ?? 10_000),
  });
}

/** Everything for AquaCo stays in this folder. Owner: Ahmed Ali. */
@Module({
  providers: [{ provide: AquaCoAdapter, useFactory: createAdapter }],
  exports: [AquaCoAdapter],
})
export class AquaCoModule {}

export { AquaCoAdapter };
