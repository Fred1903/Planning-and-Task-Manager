import type { OccurrenceChanges, TodoInstance, TodoOccurrence } from '../types/recurrence';
import type { Todo, TodoInput } from '../types/todo';
import { listOccurrenceDates, occursOn } from './recurrence-rule';

export function occurrenceId(todoId: string, occurrenceDate: string): string {
  return `${todoId}:${occurrenceDate}`;
}

function applyOccurrence(todo: Todo, occurrenceDate: string, occurrence: TodoOccurrence | undefined): TodoInstance {
  return {
    ...todo,
    ...occurrence?.changes,
    scheduledDate: occurrence?.changes.scheduledDate ?? occurrenceDate,
    completedAt: occurrence?.completedAt ?? null,
    actualMinutes: occurrence?.actualMinutes ?? null,
    key: occurrenceId(todo.id, occurrenceDate),
    occurrenceDate,
  };
}

function instancesOfSeries(
  todo: Todo & { scheduledDate: string },
  occurrences: readonly TodoOccurrence[],
  rangeStart: string,
  rangeEnd: string,
): TodoInstance[] {
  const rule = todo.recurrence;
  if (rule === null) return [];
  const byDate = new Map(occurrences.map((occurrence) => [occurrence.occurrenceDate, occurrence]));
  const dates = new Set(listOccurrenceDates(rule, todo.scheduledDate, rangeStart, rangeEnd));
  for (const occurrence of occurrences) {
    const movedTo = occurrence.changes.scheduledDate;
    if (typeof movedTo === 'string' && movedTo >= rangeStart && movedTo <= rangeEnd && occursOn(rule, todo.scheduledDate, occurrence.occurrenceDate)) {
      dates.add(occurrence.occurrenceDate);
    }
  }
  return [...dates]
    .sort()
    .flatMap((date) => {
      const occurrence = byDate.get(date);
      if (occurrence?.cancelled) return [];
      const instance = applyOccurrence(todo, date, occurrence);
      const day = instance.scheduledDate ?? date;
      return day >= rangeStart && day <= rangeEnd ? [instance] : [];
    });
}

/**
 * To-dos shown on days within [rangeStart, rangeEnd]: one-off to-dos planned (or, unplanned,
 * due) in the range, and every occurrence of recurring ones, moved occurrences included.
 */
export function buildTodoInstances(
  todos: readonly Todo[],
  occurrences: readonly TodoOccurrence[],
  rangeStart: string,
  rangeEnd: string,
): TodoInstance[] {
  const occurrencesByTodo = new Map<string, TodoOccurrence[]>();
  for (const occurrence of occurrences) {
    if (occurrence.deletedAt !== null) continue;
    occurrencesByTodo.set(occurrence.todoId, [...(occurrencesByTodo.get(occurrence.todoId) ?? []), occurrence]);
  }

  return todos.flatMap((todo) => {
    if (todo.deletedAt !== null) return [];
    if (todo.recurrence !== null) {
      const { scheduledDate } = todo;
      return scheduledDate === null
        ? []
        : instancesOfSeries({ ...todo, scheduledDate }, occurrencesByTodo.get(todo.id) ?? [], rangeStart, rangeEnd);
    }
    const day = todo.scheduledDate ?? todo.dueDate;
    return day !== null && day >= rangeStart && day <= rangeEnd ? [{ ...todo, key: todo.id, occurrenceDate: null }] : [];
  });
}

/** A to-do as a list item outside calendars (e.g. the to-do list): recurring ones appear once, as their series. */
export function toSeriesInstance(todo: Todo): TodoInstance {
  return { ...todo, key: todo.id, occurrenceDate: null };
}

const COMPARED_FIELDS = ['title', 'categoryId', 'priority', 'dueDate', 'scheduledStart', 'estimatedMinutes'] as const;

/** Changes to store on a single occurrence: only the fields that differ from its series. */
export function diffOccurrenceChanges(series: Todo, occurrenceDate: string, input: TodoInput): OccurrenceChanges {
  const changes: OccurrenceChanges = {};
  for (const field of COMPARED_FIELDS) {
    if (input[field] !== series[field]) {
      Object.assign(changes, { [field]: input[field] });
    }
  }
  if (input.scheduledDate !== null && input.scheduledDate !== occurrenceDate) {
    changes.scheduledDate = input.scheduledDate;
  }
  return changes;
}
