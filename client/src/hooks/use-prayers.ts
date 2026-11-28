import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  computePrayerTimes,
  eachDay,
  prayerCompletionId,
  type DateRange,
  type PrayerName,
  type PrayerSettings,
} from '@todoapp/shared';
import { prayerService } from '../services/prayer-service';

export interface PrayerEntry {
  prayer: PrayerName;
  date: string;
  time: string;
  done: boolean;
}

export function usePrayerSettings(): PrayerSettings | undefined {
  return useLiveQuery(() => prayerService.getSettings(), []);
}

/** Prayers of each day of the range with their done status; empty when prayers are off or no location is set. */
export function usePrayerSchedule(range: DateRange): ReadonlyMap<string, PrayerEntry[]> {
  const settings = usePrayerSettings();
  const completions = useLiveQuery(() => prayerService.listCompletions(), []);

  return useMemo(() => {
    const schedule = new Map<string, PrayerEntry[]>();
    if (settings === undefined || completions === undefined || !settings.enabled) return schedule;
    const doneIds = new Set(
      completions.filter((completion) => completion.deletedAt === null && completion.completedAt !== null).map((completion) => completion.id),
    );
    for (const day of eachDay(range)) {
      const times = computePrayerTimes(day, settings);
      if (times.length > 0) {
        schedule.set(day, times.map((time) => ({ ...time, done: doneIds.has(prayerCompletionId(day, time.prayer)) })));
      }
    }
    return schedule;
  }, [settings, completions, range.start, range.end]);
}

export function usePrayerActions() {
  return {
    setPrayerDone: prayerService.setDone,
    savePrayerSettings: prayerService.saveSettings,
  };
}

/** Done / total of the prayers shown in a schedule. */
export function countSchedule(schedule: ReadonlyMap<string, PrayerEntry[]>): { done: number; total: number } {
  const entries = [...schedule.values()].flat();
  return { done: entries.filter((entry) => entry.done).length, total: entries.length };
}
