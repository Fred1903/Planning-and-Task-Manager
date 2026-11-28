import {
  addDaysToLocalDate,
  buildTodoInstances,
  buildWeekReview,
  countPrayersDone,
  DAYS_PER_WEEK,
  PRAYERS_PER_DAY,
  weekRange,
  type WeeklyReview,
  type WeekReviewData,
} from '@todoapp/shared';
import { categoryRepository } from '../db/category-repository';
import { inDataTransaction } from '../db/database';
import { goalRepository } from '../db/goal-repository';
import { occurrenceRepository } from '../db/occurrence-repository';
import { prayerRepository } from '../db/prayer-repository';
import { reviewRepository } from '../db/review-repository';
import { todoRepository } from '../db/todo-repository';
import { prayerService } from './prayer-service';
import { newSyncFields, nowIso } from './record-factory';

/** One review per week, with the same id on every device. */
const reviewId = (weekStart: string) => `review:${weekStart}`;

async function computeWeekReview(weekStart: string): Promise<WeekReviewData> {
  const week = weekRange(weekStart);
  const [todos, occurrences, goals, categories, prayerSettings, prayerCompletions] = await Promise.all([
    todoRepository.getAll(),
    occurrenceRepository.getAll(),
    goalRepository.getAll(),
    categoryRepository.getAll(),
    prayerService.getSettings(),
    prayerRepository.getAll(),
  ]);
  const review = buildWeekReview(buildTodoInstances(todos, occurrences, week.start, week.end), goals, categories, week);
  if (!prayerSettings.enabled || prayerSettings.latitude === null) return review;
  const prayers = { done: countPrayersDone(prayerCompletions, week.start, week.end), total: DAYS_PER_WEEK * PRAYERS_PER_DAY };
  return { ...review, prayers };
}

async function upsertReview(weekStart: string, change: (review: WeeklyReview) => WeeklyReview): Promise<void> {
  const id = reviewId(weekStart);
  const base: WeeklyReview = (await reviewRepository.getById(id)) ?? {
    ...newSyncFields(id),
    weekStart,
    snapshot: null,
    postponedCount: 0,
  };
  await reviewRepository.save({ ...change(base), updatedAt: nowIso() });
}

export const reviewService = {
  listAll(): Promise<WeeklyReview[]> {
    return reviewRepository.getAll();
  },

  /** Live review of a week, from current data. */
  compute: computeWeekReview,

  /** Freezes (or refreshes, when asked) the review of a week. */
  saveSnapshot(weekStart: string): Promise<void> {
    return inDataTransaction(async () => {
      const snapshot = await computeWeekReview(weekStart);
      await upsertReview(weekStart, (review) => ({ ...review, snapshot }));
    });
  },

  /** Once a week is over, freezes its review if it had to-dos and was not frozen yet. */
  ensurePreviousWeekSnapshot(today: string): Promise<void> {
    return inDataTransaction(async () => {
      const previousWeekStart = weekRange(addDaysToLocalDate(today, -DAYS_PER_WEEK)).start;
      const existing = await reviewRepository.getById(reviewId(previousWeekStart));
      if (existing?.snapshot) return;
      const snapshot = await computeWeekReview(previousWeekStart);
      if (snapshot.totals.totalCount > 0) {
        await upsertReview(previousWeekStart, (review) => ({ ...review, snapshot }));
      }
    });
  },

  /** Counts a to-do moved from `originalDay` to a later date in that week's review. */
  recordPostponed(originalDay: string): Promise<void> {
    return upsertReview(weekRange(originalDay).start, (review) => ({ ...review, postponedCount: review.postponedCount + 1 }));
  },
};
