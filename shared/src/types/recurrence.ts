import type { SyncRecord } from './sync-record';
import type { Todo } from './todo';

export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly';

/** ISO weekday: 1 = Monday … 7 = Sunday. */
export type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/**
 * Repetition of a to-do, starting on its scheduledDate.
 * - daily: every `interval` days
 * - weekly: every `interval` weeks, on `weekdays` (empty = weekday of the start date)
 * - monthly: every `interval` months, on the start date's day of month (months without it are skipped)
 */
export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  interval: number;
  weekdays: IsoWeekday[];
  /** Last day (inclusive) an occurrence may fall on. null = forever. */
  until: string | null;
}

/** Fields of a single occurrence that may differ from its series. */
export type OccurrenceChanges = Partial<
  Pick<
    Todo,
    'title' | 'categoryId' | 'priority' | 'dueDate' | 'scheduledDate' | 'scheduledStart' | 'estimatedMinutes'
  >
>;

/**
 * Per-occurrence state of a recurring to-do: completion, cancellation or changes.
 * Its id is derived from the series and the original date, so two devices editing
 * the same occurrence update the same record instead of creating duplicates.
 */
export interface TodoOccurrence extends SyncRecord {
  todoId: string;
  /** Original date of the occurrence in the series, even if it was moved. */
  occurrenceDate: string;
  completedAt: string | null;
  /** Time actually spent on this occurrence when it differs from the planned duration. */
  actualMinutes: number | null;
  cancelled: boolean;
  changes: OccurrenceChanges;
}

/** Which occurrences an edit or deletion of a recurring to-do applies to. */
export type EditScope = 'this' | 'following';

/**
 * A to-do as shown in calendar views: a non-recurring to-do, or one occurrence of a
 * recurring one with its occurrence state applied. `id` is always the to-do's id.
 */
export interface TodoInstance extends Todo {
  /** Unique key among instances (React key, drag-and-drop id). */
  key: string;
  /** Original date of the occurrence for recurring to-dos, null otherwise. */
  occurrenceDate: string | null;
}
