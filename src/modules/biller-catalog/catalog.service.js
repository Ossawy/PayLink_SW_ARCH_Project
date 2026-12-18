import { Dependencies, Injectable } from '@nestjs/common';
import { DATABASE_POOL } from '../../shared/database/database.module.js';
import { DomainError, ERROR_KINDS } from '../../shared/errors/domain-error.js';
import { Money } from '../../shared/money/money.js';

const BILLER = 'id, code, name, adapter_code AS "adapterCode", active';
const SERVICE = `s.id, s.name, s.category_id AS "categoryId",
  s.required_input_fields AS "requiredInputFields", s.min_amount AS "minAmount", s.max_amount AS "maxAmount"`;

function notFound(code, message) {
  return new DomainError(ERROR_KINDS.NOT_FOUND, code, message);
}

@Injectable()
@Dependencies(DATABASE_POOL)
export class CatalogService {
  constructor(pool) {
    this.pool = pool;
  }

  async list() {
    const { rows } = await this.pool.query(`SELECT ${BILLER} FROM billers WHERE active ORDER BY name,id`);
    return rows;
  }

  async getBiller(billerId) {
    const { rows: [biller] } = await this.pool.query(`SELECT ${BILLER} FROM billers WHERE id = $1`, [billerId]);
    if (!biller) throw notFound('BILLER_NOT_FOUND', 'Biller not found.');
    return biller;
  }

  async details(id) {
    const biller = await this.getBiller(id);
    if (!biller.active) throw notFound('BILLER_NOT_FOUND', 'Biller not found.');
    const { rows: services } = await this.pool.query(`
      SELECT ${SERVICE} FROM biller_services s JOIN service_categories c ON c.id = s.category_id
      WHERE s.biller_id = $1 AND s.active AND c.active ORDER BY s.name,s.id
    `, [id]);
    return { ...biller, services };
  }

  async getActiveService(id) {
    const { rows: [service] } = await this.pool.query(`
      SELECT ${SERVICE}, jsonb_build_object('id',b.id,'code',b.code,'name',b.name,
        'adapterCode',b.adapter_code,'active',b.active) AS biller
      FROM biller_services s JOIN billers b ON b.id = s.biller_id JOIN service_categories c ON c.id = s.category_id
      WHERE s.id = $1 AND s.active AND b.active AND c.active
    `, [id]);
    if (!service) throw notFound('SERVICE_NOT_AVAILABLE', 'Service is unavailable.');
    return { ...service, minAmount: service.minAmount === null ? null : new Money(service.minAmount),
      maxAmount: service.maxAmount === null ? null : new Money(service.maxAmount) };
  }
}
