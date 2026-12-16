import { Dependencies, Injectable } from '@nestjs/common';
import { DATABASE_POOL } from '../../shared/database/database.module.js';

export { AUDIT_PORT } from '../../shared/contracts/ports.js';

@Injectable()
@Dependencies(DATABASE_POOL)
export class AuditService {
  constructor(pool) {
    this.pool = pool;
  }

  async record(tx, { actorId, actorType, action, entityType, entityReference, reason, details }) {
    const system = actorType === 'System';
    await tx.query(`
      INSERT INTO audit_logs (actor_id, actor_type, system_actor, action, entity_type, entity_reference, reason, details)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `, [system ? null : actorId, actorType, system ? (actorId ?? 'PayLink') : null,
      action, entityType, entityReference, reason, details ?? null]);
  }

  async search({ actorId, action, limit }) {
    const { rows } = await this.pool.query(`
      SELECT id, actor_id AS "actorId", actor_type AS "actorType", system_actor AS "systemActor",
        action, entity_type AS "entityType", entity_reference AS "entityReference", reason, created_at AS "createdAt"
      FROM audit_logs
      WHERE ($1::uuid IS NULL OR actor_id = $1) AND ($2::text IS NULL OR action = $2)
      ORDER BY created_at DESC, id DESC
      LIMIT $3
    `, [actorId, action, limit]);
    return rows;
  }
}
