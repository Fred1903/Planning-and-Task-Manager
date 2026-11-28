import { db } from './database';

/** Device-local values (never synced). */
export const metaRepository = {
  async get(key: string): Promise<string | undefined> {
    return (await db.meta.get(key))?.value;
  },

  async set(key: string, value: string): Promise<void> {
    await db.meta.put({ key, value });
  },

  async remove(keys: readonly string[]): Promise<void> {
    await db.meta.bulkDelete([...keys]);
  },
};
