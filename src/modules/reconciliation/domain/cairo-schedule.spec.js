import { describe, expect, it } from '@jest/globals';
import { cairoDateString, isNightlyRunDue, isValidDateString, previousCairoDate } from './cairo-schedule.js';

describe('cairo-schedule', () => {
  it('formats Cairo dates across UTC midnight boundaries', () => {
    // 2026-12-17 22:30 UTC is 2026-12-18 00:30 Africa/Cairo (UTC+2 in December)
    const afterCairoMidnight = new Date('2026-12-17T22:30:00Z');
    expect(cairoDateString(afterCairoMidnight)).toBe('2026-12-18');
    expect(previousCairoDate(afterCairoMidnight)).toBe('2026-12-17');
  });

  it('triggers nightly reconciliation once Cairo time passes the scheduled hour and minute', () => {
    const beforeSchedule = new Date('2026-12-17T23:59:00Z'); // 01:59 Cairo on Dec 18
    const atSchedule = new Date('2026-12-18T00:00:00Z'); // 02:00 Cairo on Dec 18

    expect(isNightlyRunDue(beforeSchedule, { hour: 2, minute: 0, lastRunDate: null })).toBeNull();
    expect(isNightlyRunDue(atSchedule, { hour: 2, minute: 0, lastRunDate: null })).toBe('2026-12-17');
    expect(isNightlyRunDue(atSchedule, { hour: 2, minute: 0, lastRunDate: '2026-12-18' })).toBeNull();
  });

  it('validates YYYY-MM-DD calendar dates strictly', () => {
    expect(isValidDateString('2026-12-17')).toBe(true);
    expect(isValidDateString('2026-02-29')).toBe(false);
    expect(isValidDateString('17-12-2026')).toBe(false);
    expect(isValidDateString('')).toBe(false);
  });
});
