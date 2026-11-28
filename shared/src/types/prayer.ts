import type { SyncRecord } from './sync-record';

export const PRAYER_NAMES = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type PrayerName = (typeof PRAYER_NAMES)[number];

export const PRAYER_METHODS = [
  'muslimWorldLeague',
  'france12',
  'france15',
  'egyptian',
  'karachi',
  'ummAlQura',
  'dubai',
  'moonsightingCommittee',
  'northAmerica',
  'kuwait',
  'qatar',
  'singapore',
  'tehran',
  'turkey',
] as const;
export type PrayerMethod = (typeof PRAYER_METHODS)[number];

export const ASR_MADHABS = ['shafi', 'hanafi'] as const;
export type AsrMadhab = (typeof ASR_MADHABS)[number];

/** User preferences for prayer times, stored as a synced setting. */
export interface PrayerSettings {
  enabled: boolean;
  latitude: number | null;
  longitude: number | null;
  /** Free text shown to the user, e.g. "Bruxelles". */
  locationLabel: string;
  method: PrayerMethod;
  madhab: AsrMadhab;
  /** Minutes before each prayer to notify; null = no notification. */
  notifyMinutesBefore: number | null;
}

export interface PrayerTime {
  prayer: PrayerName;
  date: string;
  /** Local "HH:mm". */
  time: string;
}

/** Whether the user did a prayer. Keyed by date + prayer, independent of the computed time. */
export interface PrayerCompletion extends SyncRecord {
  date: string;
  prayer: PrayerName;
  completedAt: string | null;
}
