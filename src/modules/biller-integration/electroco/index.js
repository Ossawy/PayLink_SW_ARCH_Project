import { Module } from '@nestjs/common';
import { ElectroCoAdapter } from './electroco.adapter.js';

/** Everything for ElectroCo stays in this folder. Owner: Beshoy. */
@Module({ providers: [ElectroCoAdapter], exports: [ElectroCoAdapter] })
export class ElectroCoModule {}

export { ElectroCoAdapter };
