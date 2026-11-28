import { DEFAULT_SLOT_MINUTES, TODO_PRIORITIES } from '../config/constants';
import { timeToMinutes } from '../dates/time-of-day';
import type { Todo, TodoPriority } from '../types/todo';
import { compareTodos } from '../todos/todo-status';

export interface DayProgress {
  total: number;
  done: number;
  /** 0–100, rounded. 0 when there is nothing to do. */
  percent: number;
}

export interface PriorityGroup<T extends Todo = Todo> {
  priority: TodoPriority;
  todos: T[];
}

export function getSlotMinutes(todo: Todo): number {
  return todo.estimatedMinutes ?? DEFAULT_SLOT_MINUTES;
}

const isActive = (todo: Todo) => todo.deletedAt === null;
const isOpen = (todo: Todo) => todo.completedAt === null;

/** To-dos planned on the day, plus unplanned ones due that day. */
export function getTodosForDay<T extends Todo>(todos: readonly T[], day: string): T[] {
  return todos.filter(
    (todo) =>
      isActive(todo) &&
      (todo.scheduledDate === day || (todo.scheduledDate === null && todo.dueDate === day)),
  );
}

/**
 * Open one-off to-dos left behind: planned on a past day, or unplanned with a past due date.
 * Missed occurrences of recurring to-dos are not listed: the series comes back anyway.
 */
export function getOverdueTodos<T extends Todo>(todos: readonly T[], today: string): T[] {
  return todos
    .filter(
      (todo) =>
        isActive(todo) &&
        isOpen(todo) &&
        todo.recurrence === null &&
        (todo.scheduledDate !== null
          ? todo.scheduledDate < today
          : todo.dueDate !== null && todo.dueDate < today),
    )
    .sort(compareTodos);
}

export function getDayProgress(dayTodos: readonly Todo[]): DayProgress {
  const total = dayTodos.length;
  const done = dayTodos.filter((todo) => !isOpen(todo)).length;
  return { total, done, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

/** Timed to-dos first by start time, then untimed ones by priority. */
export function compareDayTodos(a: Todo, b: Todo): number {
  if (a.scheduledStart !== null && b.scheduledStart !== null) {
    return timeToMinutes(a.scheduledStart) - timeToMinutes(b.scheduledStart) || compareTodos(a, b);
  }
  if (a.scheduledStart !== null) return -1;
  if (b.scheduledStart !== null) return 1;
  return compareTodos(a, b);
}

export function groupDayTodosByPriority<T extends Todo>(dayTodos: readonly T[]): PriorityGroup<T>[] {
  return TODO_PRIORITIES.map((priority) => ({
    priority,
    todos: dayTodos.filter((todo) => todo.priority === priority).sort(compareDayTodos),
  })).filter((group) => group.todos.length > 0);
}

/** The open timed to-do in progress or starting next, from the given minute of the day. */
export function getNextTimedTodo<T extends Todo>(dayTodos: readonly T[], nowMinutes: number): T | null {
  const upcoming = dayTodos
    .filter(
      (todo) =>
        isOpen(todo) &&
        todo.scheduledStart !== null &&
        timeToMinutes(todo.scheduledStart) + getSlotMinutes(todo) > nowMinutes,
    )
    .sort(compareDayTodos);
  return upcoming[0] ?? null;
}
