import { Dependencies, Injectable } from '@nestjs/common';
import { AUDIT_PORT } from '../../shared/contracts/ports.js';
import { TransactionRunner } from '../../shared/database/transaction-runner.js';
import { DomainError, ERROR_KINDS } from '../../shared/errors/domain-error.js';
import { Money } from '../../shared/money/money.js';
import { isUuid } from '../../shared/auth/tokens.js';
import { BillerGatewayFactory } from '../biller-integration/index.js';

const billerFields = 'id, code, name, adapter_code AS "adapterCode", active';
const serviceFields = `id,biller_id AS "billerId",category_id AS "categoryId",name,active,
  required_input_fields AS "requiredInputFields",min_amount AS "minAmount",max_amount AS "maxAmount"`;
const validText = (value, max) => typeof value === 'string' && value.trim().length > 0
  && value.length <= max && !value.includes('\u0000');
const validBound = (value) => value === null || (typeof value === 'string' && /^\d{1,16}(?:\.\d{1,2})?$/.test(value));

function checkChanges(changes, keys) {
  if (!changes || typeof changes !== 'object' || Array.isArray(changes)
    || Object.keys(changes).some((key) => !keys.includes(key) && key !== 'reason')
    || !validText(changes.reason, 500)) {
    throw new DomainError(ERROR_KINDS.INVALID, 'INVALID_CATALOG_CHANGE', 'Provide valid catalog fields and a reason.');
  }
}

function validateService({ categoryId, name, active, requiredInputFields, minAmount, maxAmount }) {
  if (!isUuid(categoryId) || !validText(name, 150) || typeof active !== 'boolean'
    || !Array.isArray(requiredInputFields) || !requiredInputFields.length || requiredInputFields.length > 20
    || !requiredInputFields.every((field) => typeof field === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,49}$/.test(field)
      && !['constructor', 'prototype'].includes(field))
    || new Set(requiredInputFields).size !== requiredInputFields.length
    || !validBound(minAmount) || !validBound(maxAmount)
    || (minAmount !== null && maxAmount !== null && new Money(minAmount).compare(new Money(maxAmount)) > 0)) {
    throw new DomainError(ERROR_KINDS.INVALID, 'INVALID_SERVICE', 'Provide a category, name, unique input fields and valid amount bounds.');
  }
}

@Injectable()
@Dependencies(TransactionRunner, AUDIT_PORT, BillerGatewayFactory)
export class CatalogAdminService {
  constructor(transactions, audit, gateways) {
    this.transactions = transactions;
    this.audit = audit;
    this.gateways = gateways;
  }

  saveBiller(id, changes, actor) {
    checkChanges(changes, ['code', 'name', 'adapterCode', 'active']);
    return this.change(async (tx) => {
      const current = id ? await this.requireRow(tx, `SELECT ${billerFields} FROM billers WHERE id=$1 FOR UPDATE`, id) : {};
      const { code, name, adapterCode, active } = { active: true, ...current, ...changes };
      if (!validText(code, 50) || !validText(name, 150) || !validText(adapterCode, 100) || typeof active !== 'boolean') {
        throw new DomainError(ERROR_KINDS.INVALID, 'INVALID_BILLER', 'Provide a valid biller code, name and adapter.');
      }
      this.gateways.get(adapterCode);
      const values = [code, name, adapterCode, active];
      const { rows: [saved] } = id
        ? await tx.query(`UPDATE billers SET code=$1,name=$2,adapter_code=$3,active=$4 WHERE id=$5 RETURNING ${billerFields}`, [...values, id])
        : await tx.query(`INSERT INTO billers (code,name,adapter_code,active) VALUES ($1,$2,$3,$4) RETURNING ${billerFields}`, values);
      await this.record(tx, { actor, saved, reason: changes.reason, entityType: 'Biller', updating: Boolean(id) });
      return saved;
    });
  }

  saveService({ id, billerId, changes, actor }) {
    checkChanges(changes, ['categoryId', 'name', 'active', 'requiredInputFields', 'minAmount', 'maxAmount']);
    return this.change(async (tx) => {
      const previous = id ? await this.requireRow(tx, `SELECT ${serviceFields} FROM biller_services WHERE id=$1 FOR UPDATE`, id) : {};
      const service = { active: true, minAmount: null, maxAmount: null, billerId, ...previous, ...changes };
      validateService(service);
      await this.requireRow(tx, 'SELECT id FROM billers WHERE id=$1', service.billerId);
      await this.requireRow(tx, 'SELECT id FROM service_categories WHERE id=$1', service.categoryId);
      const values = [service.categoryId, service.name, JSON.stringify(service.requiredInputFields),
        service.minAmount, service.maxAmount, service.active];
      const { rows: [saved] } = id ? await tx.query(`
        UPDATE biller_services SET category_id=$1,name=$2,required_input_fields=$3,min_amount=$4,max_amount=$5,active=$6
        WHERE id=$7 RETURNING ${serviceFields}`, [...values, id]) : await tx.query(`
        INSERT INTO biller_services (category_id,name,required_input_fields,min_amount,max_amount,active,biller_id)
        VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING ${serviceFields}`, [...values, service.billerId]);
      await this.record(tx, { actor, saved, reason: changes.reason, entityType: 'BillerService', updating: Boolean(id) });
      return saved;
    });
  }

  async requireRow(tx, sql, id) {
    const { rows: [row] } = await tx.query(sql, [id]);
    if (!row) throw new DomainError(ERROR_KINDS.NOT_FOUND, 'CATALOG_ENTRY_NOT_FOUND', 'Catalog entry not found.');
    return row;
  }

  async change(work) {
    try {
      return await this.transactions.run(work);
    } catch (error) {
      if (error.code === '23505') throw new DomainError(ERROR_KINDS.CONFLICT, 'DUPLICATE_CATALOG_ENTRY', 'This catalog entry already exists.');
      throw error;
    }
  }

  record(tx, { actor, saved, reason, entityType, updating }) {
    return this.audit.record(tx, { actorId: actor.id, actorType: actor.role,
      action: `${entityType}${updating ? 'Updated' : 'Created'}`, entityType, entityReference: saved.id, reason });
  }
}
