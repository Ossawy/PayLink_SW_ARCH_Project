import { describe, expect, it } from '@jest/globals';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { Money } from '../../../shared/money/money.js';
import { formatNetCoBatchCsv, parseNetCoResultCsv } from './netco-csv.js';

describe('NetCo CSV formatter and result parser', () => {
  it('formats daily batch payment rows into a CSV with exact decimal amounts and deduplicates references', () => {
    const csv = formatNetCoBatchCsv([
      { paymentReference: 'PAY-NET-1', accountReference: 'ISP-1001', billAmount: new Money('180.00') },
      { paymentReference: 'PAY-NET-1', accountReference: 'ISP-1001', billAmount: new Money('180.00') },
      { paymentReference: 'PAY-NET-2', accountReference: 'ISP-1002', billAmount: new Money('250.5') },
    ]);

    expect(csv).toBe([
      'paymentReference,accountReference,billAmount',
      'PAY-NET-1,ISP-1001,180.00',
      'PAY-NET-2,ISP-1002,250.50',
    ].join('\n') + '\n');
  });

  it('parses next-morning NetCo result CSV with exact Money amounts and Paid/Failed outcomes', () => {
    const csv = [
      'paymentReference,billerReference,billAmount,outcome,reasonCode,reasonMessage',
      'PAY-NET-1,NETCO-001,180.00,Paid,,',
      'PAY-NET-2,NETCO-002,250.50,Failed,NET-SUSPENDED,Internet subscription is suspended.',
    ].join('\n');

    const rows = parseNetCoResultCsv(csv);

    expect(rows).toEqual([
      {
        paymentReference: 'PAY-NET-1',
        billerReference: 'NETCO-001',
        billAmount: new Money('180.00'),
        outcome: 'Paid',
        reasonCode: null,
        reasonMessage: null,
      },
      {
        paymentReference: 'PAY-NET-2',
        billerReference: 'NETCO-002',
        billAmount: new Money('250.50'),
        outcome: 'Failed',
        reasonCode: 'NET-SUSPENDED',
        reasonMessage: 'Internet subscription is suspended.',
      },
    ]);
    expect(rows[1].billAmount.toString()).toBe('250.50');
  });

  it('rejects broken result CSV rows with clear row-numbered DomainError', () => {
    const csv = [
      'paymentReference,billerReference,billAmount,outcome,reasonCode,reasonMessage',
      'PAY-NET-1,NETCO-001,not-a-number,Paid,,',
      'PAY-NET-2,NETCO-002,100.00,UnknownOutcome,,',
    ].join('\n');

    try {
      parseNetCoResultCsv(csv);
      throw new Error('Expected parseNetCoResultCsv to throw');
    } catch (error) {
      expect(error).toBeInstanceOf(DomainError);
      expect(error.kind).toBe(ERROR_KINDS.INVALID);
      expect(error.code).toBe('INVALID_NETCO_RESULT_FILE');
      expect(error.details.errors).toHaveLength(2);
      expect(error.details.errors[0]).toMatch(/row 2/i);
      expect(error.details.errors[1]).toMatch(/row 3/i);
    }
  });
});
