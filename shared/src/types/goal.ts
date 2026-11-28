import type { IsoWeekday } from './recurrence';
import type { SyncRecord } from './sync-record';

/** time: target in minutes. sessions: target as a number of completed to-dos. */
export type GoalUnit = 'time' | 'sessions';

export type GoalPeriod = 'week' | 'month';

/** A recurring commitment on a category, e.g. "English: 3 h per week, before Thursday". */
export interface Goal extends SyncRecord {
  /** Top-level category (its sub-categories count too) or sub-category. */
  categoryId: string;
  unit: GoalUnit;
  target: number;
  period: GoalPeriod;
  /** Weekly goals only: only to-dos on days before this weekday count. null = whole week. */
  beforeWeekday: IsoWeekday | null;
}

export type GoalInput = Pick<Goal, 'categoryId' | 'unit' | 'target' | 'period' | 'beforeWeekday'>;

export type GoalValidationError = 'categoryNotFound' | 'invalidTarget' | 'invalidBeforeWeekday';

export type GoalError = GoalValidationError | 'goalNotFound';

export type GoalResult = { ok: true } | { ok: false; errors: GoalError[] };

export interface GoalProgress {
  goal: Goal;
  /** Planned amount in the period (minutes or to-dos), done or not. */
  planned: number;
  /** Amount actually done: only to-dos checked by the user count. */
  realized: number;
  /** 0–100, capped. */
  percent: number;
  /** Last day counted: the period end, or the day before `beforeWeekday`. */
  countedUntil: string;
}
