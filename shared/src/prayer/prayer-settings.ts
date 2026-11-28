import { PRAYER_NOTIFY_MAX_MINUTES } from '../config/constants';
import { ASR_MADHABS, PRAYER_METHODS, PRAYER_NAMES, type PrayerCompletion, type PrayerSettings } from '../types/prayer';

/** Until the user sets a location, prayers are off. Muslim World League is the most widely used default. */
export const DEFAULT_PRAYER_SETTINGS: PrayerSettings = {
  enabled: false,
  latitude: null,
  longitude: null,
  locationLabel: '',
  method: 'muslimWorldLeague',
  madhab: 'shafi',
  notifyMinutesBefore: null,
};

const LATITUDE_LIMIT = 90;
const LONGITUDE_LIMIT = 180;

const inRange = (value: number | null, limit: number) => value === null || (Number.isFinite(value) && Math.abs(value) <= limit);

export function isValidPrayerSettings(settings: PrayerSettings): boolean {
  const notify = settings.notifyMinutesBefore;
  return (
    typeof settings.enabled === 'boolean' &&
    typeof settings.locationLabel === 'string' &&
    inRange(settings.latitude, LATITUDE_LIMIT) &&
    inRange(settings.longitude, LONGITUDE_LIMIT) &&
    (settings.latitude === null) === (settings.longitude === null) &&
    PRAYER_METHODS.includes(settings.method) &&
    ASR_MADHABS.includes(settings.madhab) &&
    (notify === null || (Number.isInteger(notify) && notify > 0 && notify <= PRAYER_NOTIFY_MAX_MINUTES))
  );
}

/** Reads stored settings, falling back to defaults for anything missing or invalid. */
export function parsePrayerSettings(json: string | undefined): PrayerSettings {
  if (json === undefined) return DEFAULT_PRAYER_SETTINGS;
  try {
    const parsed: unknown = JSON.parse(json);
    const merged = { ...DEFAULT_PRAYER_SETTINGS, ...(typeof parsed === 'object' && parsed !== null ? parsed : {}) };
    return isValidPrayerSettings(merged) ? merged : DEFAULT_PRAYER_SETTINGS;
  } catch {
    return DEFAULT_PRAYER_SETTINGS;
  }
}

/** Same id on every device for a given day and prayer. */
export function prayerCompletionId(date: string, prayer: string): string {
  return `prayer:${date}:${prayer}`;
}

/** Prayers marked done within [start, end]. */
export function countPrayersDone(completions: readonly PrayerCompletion[], start: string, end: string): number {
  return completions.filter(
    (completion) =>
      completion.deletedAt === null && completion.completedAt !== null && completion.date >= start && completion.date <= end,
  ).length;
}

export const PRAYERS_PER_DAY = PRAYER_NAMES.length;
