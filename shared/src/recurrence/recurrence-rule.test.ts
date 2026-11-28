import { describe, expect, it } from 'vitest';
import type { RecurrenceRule } from '../types/recurrence';
import { isValidRecurrenceRule, listOccurrenceDates, occursOn } from './recurrence-rule';

const rule = (overrides: Partial<RecurrenceRule>): RecurrenceRule => ({
  frequency: 'daily',
  interval: 1,
  weekdays: [],
  until: null,
  ...overrides,
});

// 2026-03-10 is a Tuesday.
const START = '2026-03-10';

describe('listOccurrenceDates', () => {
  it('daily every 2 days, never before the start date', () => {
    expect(listOccurrenceDates(rule({ interval: 2 }), START, '2026-03-01', '2026-03-16')).toEqual([
      '2026-03-10',
      '2026-03-12',
      '2026-03-14',
      '2026-03-16',
    ]);
  });

  it('weekly on several weekdays', () => {
    const tuesdayThursday = rule({ frequency: 'weekly', weekdays: [2, 4] });
    expect(listOccurrenceDates(tuesdayThursday, START, '2026-03-09', '2026-03-22')).toEqual([
      '2026-03-10',
      '2026-03-12',
      '2026-03-17',
      '2026-03-19',
    ]);
  });

  it('weekly defaults to the start weekday and respects the week interval', () => {
    const everyOtherWeek = rule({ frequency: 'weekly', interval: 2 });
    expect(listOccurrenceDates(everyOtherWeek, START, START, '2026-04-07')).toEqual([
      '2026-03-10',
      '2026-03-24',
      '2026-04-07',
    ]);
  });

  it('weekly interval counts weeks from Monday, not 7-day blocks', () => {
    // Start on Sunday 2026-03-15, also on Mondays, every other week.
    const sundayMonday = rule({ frequency: 'weekly', interval: 2, weekdays: [1, 7] });
    expect(listOccurrenceDates(sundayMonday, '2026-03-15', '2026-03-15', '2026-03-31')).toEqual([
      '2026-03-15',
      '2026-03-23',
      '2026-03-29',
    ]);
  });

  it('monthly on the same day, skipping months without it', () => {
    expect(listOccurrenceDates(rule({ frequency: 'monthly' }), '2026-01-31', '2026-01-01', '2026-05-31')).toEqual([
      '2026-01-31',
      '2026-03-31',
      '2026-05-31',
    ]);
  });

  it('stops at the until date (inclusive)', () => {
    expect(listOccurrenceDates(rule({ until: '2026-03-12' }), START, START, '2026-03-31')).toEqual([
      '2026-03-10',
      '2026-03-11',
      '2026-03-12',
    ]);
  });
});

describe('occursOn', () => {
  it('matches listOccurrenceDates', () => {
    const weekly = rule({ frequency: 'weekly' });
    expect(occursOn(weekly, START, '2026-03-17')).toBe(true);
    expect(occursOn(weekly, START, '2026-03-18')).toBe(false);
    expect(occursOn(weekly, START, '2026-03-03')).toBe(false);
  });
});

describe('isValidRecurrenceRule', () => {
  it('accepts valid rules and rejects inconsistent ones', () => {
    expect(isValidRecurrenceRule(rule({ frequency: 'weekly', weekdays: [1, 3] }), START)).toBe(true);
    expect(isValidRecurrenceRule(rule({ interval: 100 }), START)).toBe(false);
    expect(isValidRecurrenceRule(rule({ frequency: 'weekly', weekdays: [1, 1] }), START)).toBe(false);
    expect(isValidRecurrenceRule(rule({ weekdays: [1] }), START)).toBe(false);
    expect(isValidRecurrenceRule(rule({ until: '2026-03-09' }), START)).toBe(false);
  });
});
