import type { WeeklyReview } from '@todoapp/shared';
import { db } from './database';

export const reviewRepository = {
  getAll(): Promise<WeeklyReview[]> {
    return db.reviews.toArray();
  },

  getById(id: string): Promise<WeeklyReview | undefined> {
    return db.reviews.get(id);
  },

  async save(review: WeeklyReview): Promise<void> {
    await db.reviews.put(review);
  },
};
