import type { TodoInput, TodoPriority } from '@todoapp/shared';
import { DEFAULT_TODO_PRIORITY, type AddKind } from '../config/constants';

export type TodoPresetKind = Exclude<AddKind, 'goal'>;

const PRESET_PRIORITY: Record<TodoPresetKind, TodoPriority> = {
  task: DEFAULT_TODO_PRIORITY,
  event: 'mandatory',
  class: 'mandatory',
  recurring: DEFAULT_TODO_PRIORITY,
};

/**
 * Starting values of the "Add" forms. `date` is the day being viewed (null = unplanned).
 * Classes and recurring activities repeat every week on that day's weekday.
 */
export function todoPreset(kind: TodoPresetKind, date: string | null, today: string): TodoInput {
  const repeats = kind === 'class' || kind === 'recurring';
  const needsDay = kind !== 'task';
  return {
    title: '',
    categoryId: null,
    priority: PRESET_PRIORITY[kind],
    dueDate: null,
    scheduledDate: date ?? (needsDay ? today : null),
    scheduledStart: null,
    estimatedMinutes: null,
    recurrence: repeats ? { frequency: 'weekly', interval: 1, weekdays: [], until: null } : null,
  };
}
