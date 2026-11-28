import type { RecurrenceRule } from './recurrence';
import type { SyncRecord } from './sync-record';

export type TodoPriority = 'mandatory' | 'important' | 'optional';

/**
 * Anything to do: an unplanned to-do ("en vrac"), a to-do planned on a day,
 * or a timed activity (class, session, appointment) when it also has a start time.
 * Dates are local calendar days (YYYY-MM-DD), times are local "HH:mm".
 */
export interface Todo extends SyncRecord {
  title: string;
  /** A top-level category or a sub-category id. */
  categoryId: string | null;
  priority: TodoPriority;
  dueDate: string | null;
  /** Day the to-do is planned for. null = unplanned ("en vrac"). */
  scheduledDate: string | null;
  /** Start time on the planned day. null = planned on the day without a time slot. */
  scheduledStart: string | null;
  /** Estimated duration, also the length of the time slot. */
  estimatedMinutes: number | null;
  /** Repetition starting on scheduledDate. null = one-off. */
  recurrence: RecurrenceRule | null;
  /** Completion of a one-off to-do. Occurrences of recurring ones are tracked in TodoOccurrence. */
  completedAt: string | null;
  /** Time actually spent, when it differs from the planned duration. null = as planned. */
  actualMinutes: number | null;
}

export type TodoInput = Pick<
  Todo,
  | 'title'
  | 'categoryId'
  | 'priority'
  | 'dueDate'
  | 'scheduledDate'
  | 'scheduledStart'
  | 'estimatedMinutes'
  | 'recurrence'
>;

export type TodoValidationError =
  | 'titleRequired'
  | 'titleTooLong'
  | 'invalidDueDate'
  | 'invalidScheduledDate'
  | 'invalidStartTime'
  | 'startTimeWithoutDate'
  | 'endsAfterMidnight'
  | 'invalidEstimate'
  | 'recurrenceWithoutDate'
  | 'invalidRecurrence'
  | 'categoryNotFound';

export type TodoError = TodoValidationError | 'todoNotFound';

export type TodoResult = { ok: true } | { ok: false; errors: TodoError[] };

export type TodoGroupBy = 'category' | 'dueDate' | 'priority';

export type DueBucket = 'overdue' | 'today' | 'soon' | 'later' | 'past' | 'none';

export type TodoGroupLabel =
  | { type: 'category'; categoryId: string | null }
  | { type: 'dueDate'; bucket: DueBucket }
  | { type: 'priority'; priority: TodoPriority };

export interface TodoGroup {
  key: string;
  label: TodoGroupLabel;
  todos: Todo[];
}

/** 'all', 'none' (to-dos without category) or a category id (includes its sub-categories). */
export type TodoCategoryFilter = string;

export interface TodoFilter {
  category: TodoCategoryFilter;
  showCompleted: boolean;
}
