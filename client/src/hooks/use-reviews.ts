import { useLiveQuery } from 'dexie-react-hooks';
import type { WeeklyReview, WeekReviewData } from '@todoapp/shared';
import { carryOverService } from '../services/carry-over-service';
import { reviewService } from '../services/review-service';

/** Stored reviews (frozen snapshots and postponement counts), most recent first. */
export function useReviews(): WeeklyReview[] | undefined {
  return useLiveQuery(
    async () =>
      (await reviewService.listAll())
        .filter((review) => review.deletedAt === null)
        .sort((a, b) => b.weekStart.localeCompare(a.weekStart)),
    [],
  );
}

/** Review computed from current data; re-runs whenever the tables it reads change. */
export function useLiveWeekReview(weekStart: string): WeekReviewData | undefined {
  return useLiveQuery(() => reviewService.compute(weekStart), [weekStart]);
}

export function useReviewActions() {
  return {
    saveSnapshot: reviewService.saveSnapshot,
    postponeTo: carryOverService.postponeTo,
    unplan: carryOverService.unplan,
  };
}
