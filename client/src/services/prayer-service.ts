import {
  isValidPrayerSettings,
  parsePrayerSettings,
  prayerCompletionId,
  type PrayerCompletion,
  type PrayerName,
  type PrayerSettings,
} from '@todoapp/shared';
import { SETTING_KEYS } from '../config/constants';
import { prayerRepository } from '../db/prayer-repository';
import { settingRepository } from '../db/setting-repository';
import { newSyncFields, nowIso } from './record-factory';

export const prayerService = {
  async getSettings(): Promise<PrayerSettings> {
    return parsePrayerSettings(await settingRepository.get(SETTING_KEYS.prayers));
  },

  async saveSettings(settings: PrayerSettings): Promise<boolean> {
    if (!isValidPrayerSettings(settings)) return false;
    await settingRepository.set(SETTING_KEYS.prayers, JSON.stringify(settings));
    return true;
  },

  listCompletions(): Promise<PrayerCompletion[]> {
    return prayerRepository.getAll();
  },

  /** Marks a prayer of a given day as done or not. Never set automatically. */
  async setDone(date: string, prayer: PrayerName, done: boolean): Promise<void> {
    const id = prayerCompletionId(date, prayer);
    const base = (await prayerRepository.getById(id)) ?? { ...newSyncFields(id), date, prayer, completedAt: null };
    await prayerRepository.save({ ...base, completedAt: done ? nowIso() : null, deletedAt: null, updatedAt: nowIso() });
  },
};
