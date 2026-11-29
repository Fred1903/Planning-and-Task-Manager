import { randomUUID } from 'node:crypto';
import { HEX_COLOR_PATTERN } from '@todoapp/shared';
import {
  CALENDAR_NAME_MAX_LENGTH,
  DEFAULT_CALENDAR_COLOR,
  LEGACY_CALENDAR_NAME,
  SERVER_SETTING_KEYS,
} from '../config/constants';
import type { ServerSettingRepository } from '../repositories/server-setting-repository';

/** A connected calendar, with its secret address: kept on the server only. */
export interface CalendarSource {
  id: string;
  name: string;
  color: string;
  url: string;
  lastRefreshAt: string | null;
  lastError: string | null;
}

export interface CalendarSourceInput {
  name?: string;
  color?: string;
  url?: string;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const isNullableString = (value: unknown): value is string | null => value === null || typeof value === 'string';

function isSource(value: unknown): value is CalendarSource {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.color === 'string' &&
    typeof value.url === 'string' &&
    isNullableString(value.lastRefreshAt) &&
    isNullableString(value.lastError)
  );
}

/** Google iCal addresses start with https:// (webcal:// is the same feed). */
export function normalizeCalendarUrl(url: string): string | null {
  const trimmed = url.trim().replace(/^webcal:\/\//i, 'https://');
  try {
    return new URL(trimmed).protocol === 'https:' ? trimmed : null;
  } catch {
    return null;
  }
}

/** Checks a request body; returns the cleaned fields, or null when a given field is invalid. */
export function parseSourceInput(body: unknown): CalendarSourceInput | null {
  if (!isObject(body)) return null;
  const input: CalendarSourceInput = {};
  if (body.name !== undefined) {
    if (typeof body.name !== 'string') return null;
    const name = body.name.trim();
    if (name === '' || name.length > CALENDAR_NAME_MAX_LENGTH) return null;
    input.name = name;
  }
  if (body.color !== undefined) {
    if (typeof body.color !== 'string' || !HEX_COLOR_PATTERN.test(body.color)) return null;
    input.color = body.color;
  }
  if (body.url !== undefined) {
    const url = typeof body.url === 'string' ? normalizeCalendarUrl(body.url) : null;
    if (url === null) return null;
    input.url = url;
  }
  return input;
}

/** The list of connected calendars, stored as JSON in the server's own settings table. */
export function createCalendarSourceStore(settings: ServerSettingRepository) {
  const keys = SERVER_SETTING_KEYS;

  async function migrateLegacy(): Promise<CalendarSource[]> {
    const url = await settings.get(keys.legacyCalendarUrl);
    const sources: CalendarSource[] =
      url === undefined
        ? []
        : [
            {
              id: randomUUID(),
              name: LEGACY_CALENDAR_NAME,
              color: DEFAULT_CALENDAR_COLOR,
              url,
              lastRefreshAt: (await settings.get(keys.legacyCalendarLastRefreshAt)) ?? null,
              lastError: (await settings.get(keys.legacyCalendarLastError)) ?? null,
            },
          ];
    await settings.set(keys.calendars, JSON.stringify(sources));
    for (const key of [keys.legacyCalendarUrl, keys.legacyCalendarLastRefreshAt, keys.legacyCalendarLastError]) {
      await settings.remove(key);
    }
    return sources;
  }

  return {
    async list(): Promise<CalendarSource[]> {
      const json = await settings.get(keys.calendars);
      if (json === undefined) return migrateLegacy();
      const value: unknown = JSON.parse(json);
      return Array.isArray(value) ? value.filter(isSource) : [];
    },

    async save(sources: readonly CalendarSource[]): Promise<void> {
      await settings.set(keys.calendars, JSON.stringify(sources));
    },
  };
}

export type CalendarSourceStore = ReturnType<typeof createCalendarSourceStore>;
