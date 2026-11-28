import type { Todo, TodoInstance } from '@todoapp/shared';

/** What is being dragged: a to-do shown in a calendar, or an unplanned to-do from the list. */
export type DragSource =
  | { kind: 'instance'; instance: TodoInstance; color: string | undefined }
  | { kind: 'unplanned'; todo: Todo; color: string | undefined };

/** Where it can be dropped. */
export type DropTarget =
  /** A day column of an hour grid: the drop position gives the start time. */
  | { kind: 'timed'; day: string; startHour: number; hourCount: number }
  /** A day without time slots. keepTime: keep the current time (month), otherwise remove it (all-day row). */
  | { kind: 'day'; day: string; keepTime: boolean };

const hasKind = (value: unknown, kinds: readonly string[]): value is { kind: string } =>
  typeof value === 'object' && value !== null && 'kind' in value && kinds.includes(String(value.kind));

export function isDragSource(value: unknown): value is DragSource {
  return hasKind(value, ['instance', 'unplanned']);
}

export function isDropTarget(value: unknown): value is DropTarget {
  return hasKind(value, ['timed', 'day']);
}

export function dragSourceTodo(source: DragSource): Todo {
  return source.kind === 'instance' ? source.instance : source.todo;
}

export function dragSourceId(source: DragSource): string {
  return source.kind === 'instance' ? `instance:${source.instance.key}` : `unplanned:${source.todo.id}`;
}
