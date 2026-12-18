import { Module } from '@nestjs/common';
import { TopUpNetAdapter } from './topupnet.adapter.js';

function createAdapter() {
  return new TopUpNetAdapter({
    url: process.env.TOPUPNET_URL ?? 'http://localhost:4003',
    timeoutMs: Number(process.env.BILLER_TIMEOUT_MS ?? 10_000),
  });
}

/** Everything for TopUpNet stays in this folder. Owner: Ahmed Ali. */
@Module({
  providers: [{ provide: TopUpNetAdapter, useFactory: createAdapter }],
  exports: [TopUpNetAdapter],
})
export class TopUpNetModule {}

export { TopUpNetAdapter };
