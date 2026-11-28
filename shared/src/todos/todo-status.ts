import { DUE_SOON_DAYS, TODO_PRIORITIES } from '../config/constants';
import { addDaysToLocalDate } from '../dates/local-date';
import type { DueBucket, Todo } from '../types/todo';

export function isTodoOverdue(todo: Todo, today: string): boolean {
  return todo.completedAt === null && todo.dueDate !== null && todo.dueDate < today;
}

export function getDueBucket(todo: Todo, today: string): DueBucket {
  if (todo.dueDate === null) {
    return 'none';
  }
  if (todo.dueDate < today) {
    return todo.completedAt === null ? 'overdue' : 'past';
  }
  if (todo.dueDate === today) {
    return 'today';
  }
  return todo.dueDate <= addDaysToLocalDate(today, DUE_SOON_DAYS) ? 'soon' : 'later';
}

/** Open first, then by priority, due date (none last) and creation date. */
export function compareTodos(a: Todo, b: Todo): number {
  const byCompletion = Number(a.completedAt !== null) - Number(b.completedAt !== null);
  if (byCompletion !== 0) {
    return byCompletion;
  }
  const byPriority = TODO_PRIORITIES.indexOf(a.priority) - TODO_PRIORITIES.indexOf(b.priority);
  if (byPriority !== 0) {
    return byPriority;
  }
  if (a.dueDate !== b.dueDate) {
    if (a.dueDate === null) return 1;
    if (b.dueDate === null) return -1;
    return a.dueDate < b.dueDate ? -1 : 1;
  }
  return a.createdAt.localeCompare(b.createdAt);
}
