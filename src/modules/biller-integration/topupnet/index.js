import { Module } from '@nestjs/common';
import { TopUpNetAdapter } from './topupnet.adapter.js';

/** Everything for TopUpNet stays in this folder. Owner: Ahmed Ali. */
@Module({ providers: [TopUpNetAdapter], exports: [TopUpNetAdapter] })
export class TopUpNetModule {}

export { TopUpNetAdapter };
