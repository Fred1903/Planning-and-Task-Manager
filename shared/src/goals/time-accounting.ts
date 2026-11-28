import { getCategoryPath } from '../categories/category-path';
import { getSlotMinutes } from '../day/day-plan';
import type { Category } from '../types/category';
import type { Todo } from '../types/todo';

/** Planned duration: the time slot for timed to-dos, otherwise the estimate (0 if none). */
export function plannedMinutesOf(todo: Todo): number {
  return todo.scheduledStart !== null ? getSlotMinutes(todo) : (todo.estimatedMinutes ?? 0);
}

/** Time actually done: 0 unless checked; the corrected time if given, else the planned duration. */
export function realizedMinutesOf(todo: Todo): number {
  return todo.completedAt === null ? 0 : (todo.actualMinutes ?? plannedMinutesOf(todo));
}

/** Whether the to-do is in the category, or in one of its sub-categories. */
export function belongsToCategory(todo: Todo, categoryId: string, categories: readonly Category[]): boolean {
  const path = getCategoryPath(todo.categoryId, categories);
  return path !== null && (path.root.id === categoryId || path.sub?.id === categoryId);
}

/** The day a to-do counts on: its planned day, or its due day when unplanned. */
export function dayOf(todo: Todo): string | null {
  return todo.scheduledDate ?? todo.dueDate;
}

export interface TimeTotals {
  plannedMinutes: number;
  realizedMinutes: number;
}

/** Planned and actually done time of a set of to-dos (e.g. one day). */
export function sumTime(todos: readonly Todo[]): TimeTotals {
  return {
    plannedMinutes: todos.reduce((sum, todo) => sum + plannedMinutesOf(todo), 0),
    realizedMinutes: todos.reduce((sum, todo) => sum + realizedMinutesOf(todo), 0),
  };
}
