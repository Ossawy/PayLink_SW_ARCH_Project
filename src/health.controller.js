import { Bind, Controller, Dependencies, Get, Res } from '@nestjs/common';
import { ApiOkResponse, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import amqplib from 'amqplib';
import { DATABASE_POOL } from './shared/database/database.module.js';

async function checkBroker(urlString, timeoutMs = 2_000) {
  let timedOut = false;
  let timer = null;
  const connectPromise = amqplib.connect(urlString, { timeout: timeoutMs }).then(
    async (connection) => {
      if (timedOut) {
        await connection.close().catch(() => {});
        return null;
      }
      return connection;
    },
  );
  connectPromise.catch(() => {});

  try {
    const timeoutPromise = new Promise((_, reject) => {
      timer = setTimeout(() => {
        timedOut = true;
        reject(new Error('AMQP readiness timeout'));
      }, timeoutMs);
      timer.unref();
    });
    const connection = await Promise.race([connectPromise, timeoutPromise]);
    if (!connection) return 'down';
    await connection.close().catch(() => {});
    return 'ok';
  } catch {
    return 'down';
  } finally {
    clearTimeout(timer);
  }
}

const readiness = (status, database) => ({
  schema: { example: { status, checks: { database, broker: 'ok' } } },
  description: 'The broker is "skipped" when PayLink runs without RabbitMQ',
});

@ApiTags('Health')
@Controller('health')
@Dependencies(DATABASE_POOL)
export class HealthController {
  constructor(pool) {
    this.pool = pool;
  }

  @Get()
  @ApiOkResponse({ schema: { example: { status: 'ok' } }, description: 'PayLink is running' })
  getHealth() {
    return { status: 'ok' };
  }

  @Get('ready')
  @ApiOkResponse(readiness('ready', 'ok'))
  @ApiServiceUnavailableResponse(readiness('not_ready', 'down'))
  @Bind(Res({ passthrough: true }))
  async getReadiness(response) {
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
      ? await checkBroker(process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672')
      : 'skipped';

    const ready = database === 'ok' && broker !== 'down';
    if (!ready) response.status(503); // not an exception, because the error filter would change the answer
    return { status: ready ? 'ready' : 'not_ready', checks: { database, broker } };
  }
}
