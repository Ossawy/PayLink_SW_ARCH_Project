import { Module } from '@nestjs/common';
import { ElectroCoAdapter } from './electroco.adapter.js';

function createAdapter() {
  return new ElectroCoAdapter({
    url: process.env.ELECTROCO_URL ?? 'http://localhost:4001',
    timeoutMs: Number(process.env.ELECTROCO_TIMEOUT_MS ?? 10_000), // BR-09: 10 seconds
  });
}

/** Everything for ElectroCo stays in this folder. Owner: Beshoy. */
@Module({
  providers: [{ provide: ElectroCoAdapter, useFactory: createAdapter }],
  exports: [ElectroCoAdapter],
})
export class ElectroCoModule {}

export { ElectroCoAdapter };
