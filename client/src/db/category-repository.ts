import type { Category } from '@todoapp/shared';
import { db } from './database';

export const categoryRepository = {
  getAll(): Promise<Category[]> {
    return db.categories.toArray();
  },

  getById(id: string): Promise<Category | undefined> {
    return db.categories.get(id);
  },

  async save(category: Category): Promise<void> {
    await db.categories.put(category);
  },

  async saveMany(categories: readonly Category[]): Promise<void> {
    await db.categories.bulkPut([...categories]);
  },

  inTransaction<T>(work: () => Promise<T>): Promise<T> {
    return db.transaction('rw', db.categories, work);
  },
};
