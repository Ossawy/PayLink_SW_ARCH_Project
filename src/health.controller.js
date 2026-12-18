import net from 'node:net';
import { Controller, Dependencies, Get, ServiceUnavailableException } from '@nestjs/common';
import { DATABASE_POOL } from './shared/database/database.module.js';

function checkTcp(urlString, timeoutMs = 2_000) {
  return new Promise((resolve) => {
    let parsed;
    try {
      parsed = new URL(urlString);
    } catch {
      resolve('down');
      return;
    }
    const port = Number(parsed.port || (parsed.protocol === 'amqps:' ? 5671 : 5672));
    const socket = net.createConnection({ host: parsed.hostname, port });
    let settled = false;
    const finish = (status) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(status);
    };
    socket.setTimeout(timeoutMs, () => finish('down'));
    socket.once('connect', () => finish('ok'));
    socket.once('error', () => finish('down'));
  });
}

@Controller('health')
@Dependencies(DATABASE_POOL)
export class HealthController {
  constructor(pool) {
    this.pool = pool;
  }

  @Get()
  getHealth() {
    return { status: 'ok' };
  }

  @Get('ready')
  async getReadiness() {
    let database = 'down';
    try {
      if (typeof this.pool?.query === 'function') {
        await this.pool.query('SELECT 1');
        database = 'ok';
      }
    } catch {
      database = 'down';
    }

    const useBroker = (process.env.EVENT_TRANSPORT ?? 'in-process').trim().toLowerCase() === 'rabbitmq';
    const broker = useBroker
      ? await checkTcp(process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672')
      : 'skipped';

    const ready = database === 'ok' && broker !== 'down';
    const body = { status: ready ? 'ready' : 'not_ready', checks: { database, broker } };
    if (!ready) {
      throw new ServiceUnavailableException(body);
    }
    return body;
  }
}
