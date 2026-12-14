import { describe, expect, it } from 'bun:test';
import {
  FREEDOM_COUNTDOWN_END_DATE,
  FREEDOM_COUNTDOWN_MONTHS,
  FREEDOM_COUNTDOWN_TOTAL_DAYS,
  isFreedomCountdownDayKey,
} from '@/data/freedomCountdown';

describe('Freedom Countdown calendar', () => {
  it('ends on July 19, 2027', () => {
    expect(FREEDOM_COUNTDOWN_END_DATE).toBe('July 19, 2027');
    expect(FREEDOM_COUNTDOWN_MONTHS.at(-1)).toBe('July 2027');
  });

  it('contains 170 work days from March 2026 through July 2027', () => {
    expect(FREEDOM_COUNTDOWN_MONTHS).toHaveLength(17);
    expect(FREEDOM_COUNTDOWN_MONTHS[0]).toBe('March 2026');
    expect(FREEDOM_COUNTDOWN_TOTAL_DAYS).toBe(170);
    expect(FREEDOM_COUNTDOWN_MONTHS).not.toContain('August 2027');
  });

  it('counts only days in the shortened calendar', () => {
    expect(isFreedomCountdownDayKey('0-0')).toBe(true);
    expect(isFreedomCountdownDayKey('16-9')).toBe(true);
    expect(isFreedomCountdownDayKey('17-0')).toBe(false);
    expect(isFreedomCountdownDayKey('16-10')).toBe(false);
  });
});
