import type { Goal } from '@todoapp/shared';
import { db } from './database';

export const goalRepository = {
  getAll(): Promise<Goal[]> {
    return db.goals.toArray();
  },

  getById(id: string): Promise<Goal | undefined> {
    return db.goals.get(id);
  },

  async save(goal: Goal): Promise<void> {
    await db.goals.put(goal);
  },

  async saveMany(goals: readonly Goal[]): Promise<void> {
    await db.goals.bulkPut([...goals]);
  },
};
