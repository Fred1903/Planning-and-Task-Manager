import type { TodoOccurrence } from '@todoapp/shared';
import { db } from './database';

export const occurrenceRepository = {
  getAll(): Promise<TodoOccurrence[]> {
    return db.occurrences.toArray();
  },

  getById(id: string): Promise<TodoOccurrence | undefined> {
    return db.occurrences.get(id);
  },

  async save(occurrence: TodoOccurrence): Promise<void> {
    await db.occurrences.put(occurrence);
  },
};
