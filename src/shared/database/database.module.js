import { Dependencies, Global, Module } from '@nestjs/common';
import { TransactionRunner } from './transaction-runner.js';

export const DATABASE_POOL = Symbol('DATABASE_POOL');

@Global()
@Module({})
@Dependencies(DATABASE_POOL)
export class DatabaseModule {
  constructor(pool) {
    this.pool = pool;
  }

  static register(pool) {
    return {
      module: DatabaseModule,
      providers: [
        { provide: DATABASE_POOL, useValue: pool },
        {
          provide: TransactionRunner,
          inject: [DATABASE_POOL],
          useFactory: (databasePool) => new TransactionRunner(databasePool),
        },
      ],
      exports: [DATABASE_POOL, TransactionRunner],
    };
  }

  onApplicationShutdown() {
    return this.pool.end();
  }
}
