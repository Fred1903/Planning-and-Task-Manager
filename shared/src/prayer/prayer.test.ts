import { describe, expect, it } from 'vitest';
import { timeToMinutes } from '../dates/time-of-day';
import type { PrayerCompletion, PrayerSettings } from '../types/prayer';
import { computePrayerTimes } from './prayer-times';
import { countPrayersDone, DEFAULT_PRAYER_SETTINGS, isValidPrayerSettings, parsePrayerSettings } from './prayer-settings';

// Brussels. Times are in the test machine's time zone, so only relative checks are made.
const brussels: PrayerSettings = { ...DEFAULT_PRAYER_SETTINGS, enabled: true, latitude: 50.85, longitude: 4.35 };
const minutes = (settings: PrayerSettings, day: string) =>
  Object.fromEntries(computePrayerTimes(day, settings).map((time) => [time.prayer, timeToMinutes(time.time)]));

describe('computePrayerTimes', () => {
  it('returns the five prayers in order', () => {
    const times = computePrayerTimes('2026-03-10', brussels);
    expect(times.map((time) => time.prayer)).toEqual(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']);
    const values = times.map((time) => timeToMinutes(time.time));
    expect([...values].sort((a, b) => a - b)).toEqual(values);
  });

  it('returns nothing without a location', () => {
    expect(computePrayerTimes('2026-03-10', DEFAULT_PRAYER_SETTINGS)).toEqual([]);
  });

  it('depends on the method and the Asr madhab', () => {
    const mwl = minutes(brussels, '2026-03-10');
    const france12 = minutes({ ...brussels, method: 'france12' }, '2026-03-10');
    const hanafi = minutes({ ...brussels, madhab: 'hanafi' }, '2026-03-10');
    expect(france12.fajr).toBeGreaterThan(mwl.fajr ?? 0);
    expect(france12.isha).toBeLessThan(mwl.isha ?? 0);
    expect(hanafi.asr).toBeGreaterThan(mwl.asr ?? 0);
    expect(hanafi.dhuhr).toBe(mwl.dhuhr);
  });

  it('changes with the seasons', () => {
    expect(minutes(brussels, '2026-06-21').maghrib).toBeGreaterThan(minutes(brussels, '2026-12-21').maghrib ?? 0);
  });
});

describe('prayer settings', () => {
  it('validates coordinates and notification delay', () => {
    expect(isValidPrayerSettings(brussels)).toBe(true);
    expect(isValidPrayerSettings({ ...brussels, latitude: 95 })).toBe(false);
    expect(isValidPrayerSettings({ ...brussels, longitude: null })).toBe(false);
    expect(isValidPrayerSettings({ ...brussels, notifyMinutesBefore: 0 })).toBe(false);
  });

  it('parses stored JSON safely', () => {
    expect(parsePrayerSettings(undefined)).toEqual(DEFAULT_PRAYER_SETTINGS);
    expect(parsePrayerSettings('not json')).toEqual(DEFAULT_PRAYER_SETTINGS);
    expect(parsePrayerSettings(JSON.stringify({ latitude: 50.85, longitude: 4.35, enabled: true }))).toEqual(brussels);
  });
});

describe('countPrayersDone', () => {
  const completion = (date: string, done: boolean): PrayerCompletion => ({
    id: date,
    date,
    prayer: 'fajr',
    completedAt: done ? '2026-03-10T05:00:00.000Z' : null,
    createdAt: '2026-03-10T05:00:00.000Z',
    updatedAt: '2026-03-10T05:00:00.000Z',
    deletedAt: null,
  });

  it('counts done prayers in the range only', () => {
    const completions = [completion('2026-03-09', true), completion('2026-03-10', false), completion('2026-03-16', true)];
    expect(countPrayersDone(completions, '2026-03-09', '2026-03-15')).toBe(1);
  });
});
