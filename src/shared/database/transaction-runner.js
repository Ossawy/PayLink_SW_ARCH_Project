export class TransactionRunner {
  constructor(pool) {
    this.pool = pool;
  }

  async run(work) {
    const client = await this.pool.connect();
    let discard = true;
    try {
      await client.query('BEGIN');
      discard = false;
      const result = await work(client);
      const commit = await client.query('COMMIT');
      if (commit.command !== 'COMMIT') {
        throw new Error('PostgreSQL did not commit the transaction');
      }
      return result;
    } catch (error) {
      if (!discard) {
        // Preserve the original failure and discard a client whose rollback also failed.
        try {
          await client.query('ROLLBACK');
        } catch {
          discard = true;
        }
      }
      throw error;
    } finally {
      client.release(discard);
    }
  }
}
