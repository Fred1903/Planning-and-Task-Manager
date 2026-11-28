import type { Category } from '@todoapp/shared';
import { db } from './database';

export const seedRepository = {
  /** Runs `seed` once per device: the flag and the inserted categories are written atomically. */
  runOnce(flagKey: string, buildCategories: () => Category[]): Promise<void> {
    return db.transaction('rw', db.categories, db.meta, async () => {
      if ((await db.meta.get(flagKey)) !== undefined) {
        return;
      }
      const categories = buildCategories();
      const existingIds = new Set(
        (await db.categories.bulkGet(categories.map((category) => category.id)))
          .filter((category) => category !== undefined)
          .map((category) => category.id),
      );
      await db.categories.bulkPut(categories.filter((category) => !existingIds.has(category.id)));
      await db.meta.put({ key: flagKey, value: new Date().toISOString() });
    });
  },
};
