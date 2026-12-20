import { describe, expect, it } from 'bun:test';
import {
  FREEDOM_COUNTDOWN_END_DATE,
  FREEDOM_COUNTDOWN_MONTHS,
  FREEDOM_COUNTDOWN_TOTAL_DAYS,
  isFreedomCountdownDayKey,
} from '@/data/freedomCountdown';

describe('Freedom Countdown calendar', () => {
  it('ends on April 30, 2027', () => {
    expect(FREEDOM_COUNTDOWN_END_DATE).toBe('April 30, 2027');
    expect(FREEDOM_COUNTDOWN_MONTHS.at(-1)).toBe('April 2027');
  });

  it('contains 140 work days from March 2026 through April 2027', () => {
    expect(FREEDOM_COUNTDOWN_MONTHS).toHaveLength(14);
    expect(FREEDOM_COUNTDOWN_MONTHS[0]).toBe('March 2026');
    expect(FREEDOM_COUNTDOWN_TOTAL_DAYS).toBe(140);
    expect(FREEDOM_COUNTDOWN_MONTHS).not.toContain('May 2027');
  });

  it('counts only days in the shortened calendar', () => {
    expect(isFreedomCountdownDayKey('0-0')).toBe(true);
    expect(isFreedomCountdownDayKey('13-9')).toBe(true);
    expect(isFreedomCountdownDayKey('14-0')).toBe(false);
    expect(isFreedomCountdownDayKey('13-10')).toBe(false);
  });
});
