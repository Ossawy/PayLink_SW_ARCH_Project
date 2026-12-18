import { describe, expect, it } from '@jest/globals';
import { Money } from '../../../shared/money/money.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { parseSettlementCsv } from './settlement-parser.js';

describe('parseSettlementCsv', () => {
  it('parses valid settlement CSV rows into exact Money amounts and normalized outcomes', () => {
    const csv = [
      'externalReference,amount,outcome',
      'PAY-001,350.00,Paid',
      'PAY-002,125.5,failed',
      'PAY-003, 99.95 , PAID ',
    ].join('\n');

    const records = parseSettlementCsv(csv);

    expect(records).toHaveLength(3);
    expect(records[0]).toEqual({
      externalReference: 'PAY-001',
      amount: new Money('350.00'),
      outcome: 'Paid',
    });
    expect(records[0].amount.toString()).toBe('350.00');
    expect(records[1].amount.toString()).toBe('125.50');
    expect(records[1].outcome).toBe('Failed');
    expect(records[2].amount.toString()).toBe('99.95');
    expect(records[2].outcome).toBe('Paid');
  });

  it('deduplicates identical repeated rows within the same file', () => {
    const csv = [
      'externalReference,amount,outcome',
      'PAY-001,350.00,Paid',
      'PAY-001,350.00,Paid',
    ].join('\n');

    const records = parseSettlementCsv(csv);

    expect(records).toHaveLength(1);
    expect(records[0].externalReference).toBe('PAY-001');
  });

  it('rejects conflicting duplicate references in the same file', () => {
    const csv = [
      'externalReference,amount,outcome',
      'PAY-001,350.00,Paid',
      'PAY-001,350.00,Failed',
    ].join('\n');

    expect(() => parseSettlementCsv(csv)).toThrow(DomainError);
    try {
      parseSettlementCsv(csv);
    } catch (error) {
      expect(error.kind).toBe(ERROR_KINDS.VALIDATION);
      expect(error.code).toBe('INVALID_SETTLEMENT_FILE');
      expect(error.message).toMatch(/row 3/i);
    }
  });

  it('reports broken rows with clear row numbers', () => {
    const csv = [
      'externalReference,amount,outcome',
      'PAY-001,not-a-number,Paid',
      'PAY-002,100.00,UnknownStatus',
      ',50.00,Paid',
      'PAY-004,10.00',
      'PAY-005,-5.00,Paid',
      'PAY-006,10.123,Paid',
    ].join('\n');

    try {
      parseSettlementCsv(csv);
      throw new Error('Expected parseSettlementCsv to throw');
    } catch (error) {
      expect(error).toBeInstanceOf(DomainError);
      expect(error.kind).toBe(ERROR_KINDS.VALIDATION);
      expect(error.code).toBe('INVALID_SETTLEMENT_FILE');
      expect(error.details.errors).toHaveLength(6);
      expect(error.details.errors[0]).toMatch(/row 2/i);
      expect(error.details.errors[1]).toMatch(/row 3/i);
    }
  });

  it('rejects missing header or empty CSV content', () => {
    expect(() => parseSettlementCsv('')).toThrow(DomainError);
    expect(() => parseSettlementCsv('wrong,header,cols\nPAY-1,10.00,Paid')).toThrow(DomainError);
  });
});
