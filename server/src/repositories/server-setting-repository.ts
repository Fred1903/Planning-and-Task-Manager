import { eq } from 'drizzle-orm';
import type { AppDatabase } from '../db/database';
import { serverSettings } from '../db/schema';

export function createServerSettingRepository(db: AppDatabase) {
  return {
    async get(key: string): Promise<string | undefined> {
      return (await db.select().from(serverSettings).where(eq(serverSettings.key, key)).get())?.value;
    },

    async set(key: string, value: string): Promise<void> {
      await db.insert(serverSettings).values({ key, value }).onConflictDoUpdate({ target: serverSettings.key, set: { value } }).run();
    },

    async remove(key: string): Promise<void> {
      await db.delete(serverSettings).where(eq(serverSettings.key, key)).run();
    },
  };
}

export type ServerSettingRepository = ReturnType<typeof createServerSettingRepository>;
