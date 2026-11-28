import { db } from './database';

export const settingRepository = {
  async get(key: string): Promise<string | undefined> {
    const setting = await db.settings.get(key);
    return setting?.value;
  },

  async set(key: string, value: string): Promise<void> {
    await db.settings.put({ key, value, updatedAt: new Date().toISOString() });
  },
};
