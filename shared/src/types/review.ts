import type { GoalUnit } from './goal';
import type { SyncRecord } from './sync-record';

/** Category names are copied into the review so it stays readable if categories change later. */
export interface ReviewCategoryLabel {
  categoryId: string | null;
  rootName: string | null;
  subName: string | null;
  color: string | null;
}

export interface ReviewGoal {
  unit: GoalUnit;
  target: number;
  realized: number;
  percent: number;
}

export interface ReviewRow extends ReviewCategoryLabel {
  /** 0 = top-level category (includes its sub-categories), 1 = sub-category. */
  depth: 0 | 1;
  plannedMinutes: number;
  realizedMinutes: number;
  plannedCount: number;
  doneCount: number;
  goal: ReviewGoal | null;
}

export interface ReviewTotals {
  plannedMinutes: number;
  realizedMinutes: number;
  totalCount: number;
  doneCount: number;
}

export type ReviewInsight =
  | { type: 'goalReached'; label: ReviewCategoryLabel; goal: ReviewGoal }
  | { type: 'goalProgress'; label: ReviewCategoryLabel; goal: ReviewGoal }
  | { type: 'allDone'; label: ReviewCategoryLabel; count: number }
  | { type: 'tasksDone'; done: number; total: number };

export interface WeekReviewData {
  weekStart: string;
  weekEnd: string;
  rows: ReviewRow[];
  totals: ReviewTotals;
  insights: ReviewInsight[];
  /** Prayers done / expected over the week. Absent when prayers are off, and in reviews saved before they existed. */
  prayers?: { done: number; total: number };
}

/**
 * Weekly review of a week (id derived from weekStart). `snapshot` is frozen once the week
 * is over; `postponedCount` counts to-dos of that week the user moved to a later date.
 */
export interface WeeklyReview extends SyncRecord {
  weekStart: string;
  snapshot: WeekReviewData | null;
  postponedCount: number;
}
