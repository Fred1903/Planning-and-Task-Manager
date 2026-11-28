import type { PrayerCompletion } from '@todoapp/shared';
import { db } from './database';

export const prayerRepository = {
  getAll(): Promise<PrayerCompletion[]> {
    return db.prayers.toArray();
  },

  getById(id: string): Promise<PrayerCompletion | undefined> {
    return db.prayers.get(id);
  },

  async save(completion: PrayerCompletion): Promise<void> {
    await db.prayers.put(completion);
  },
};
