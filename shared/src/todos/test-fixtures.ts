import type { Todo } from '../types/todo';

const FIXTURE_DATE = '2026-01-01T00:00:00.000Z';

export function makeTodo(overrides: Partial<Todo> & Pick<Todo, 'id'>): Todo {
  return {
    title: overrides.id,
    categoryId: null,
    priority: 'important',
    dueDate: null,
    scheduledDate: null,
    scheduledStart: null,
    estimatedMinutes: null,
    recurrence: null,
    actualMinutes: null,
    completedAt: null,
    createdAt: FIXTURE_DATE,
    updatedAt: FIXTURE_DATE,
    deletedAt: null,
    ...overrides,
  };
}
