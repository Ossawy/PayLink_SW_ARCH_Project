import { Module } from '@nestjs/common';
import { AquaCoAdapter } from './aquaco.adapter.js';

/** Everything for AquaCo stays in this folder. Owner: Ahmed Ali. */
@Module({ providers: [AquaCoAdapter], exports: [AquaCoAdapter] })
export class AquaCoModule {}

export { AquaCoAdapter };
