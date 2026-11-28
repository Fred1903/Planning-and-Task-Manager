import type { SyncRecord } from './sync-record';

export type TodoPriority = 'mandatory' | 'important' | 'optional';

/** Dates are local calendar days formatted as YYYY-MM-DD. */
export interface Todo extends SyncRecord {
  title: string;
  /** A top-level category or a sub-category id. */
  categoryId: string | null;
  priority: TodoPriority;
  dueDate: string | null;
  /** Day the to-do is planned for. null = unplanned ("en vrac"). */
  scheduledDate: string | null;
  estimatedMinutes: number | null;
  completedAt: string | null;
}

export type TodoInput = Pick<
  Todo,
  'title' | 'categoryId' | 'priority' | 'dueDate' | 'scheduledDate' | 'estimatedMinutes'
>;

export type TodoValidationError =
  | 'titleRequired'
  | 'titleTooLong'
  | 'invalidDueDate'
  | 'invalidScheduledDate'
  | 'invalidEstimate'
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
