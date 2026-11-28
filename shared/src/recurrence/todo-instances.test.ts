import { describe, expect, it } from 'vitest';
import { makeTodo } from '../todos/test-fixtures';
import type { TodoOccurrence } from '../types/recurrence';
import type { TodoInput } from '../types/todo';
import { buildTodoInstances, diffOccurrenceChanges, occurrenceId } from './todo-instances';

const DATE = '2026-01-01T00:00:00.000Z';
const daily = makeTodo({
  id: 'daily',
  title: 'Anglais',
  scheduledDate: '2026-03-10',
  scheduledStart: '09:00',
  recurrence: { frequency: 'daily', interval: 1, weekdays: [], until: null },
});

function occurrence(date: string, overrides: Partial<TodoOccurrence>): TodoOccurrence {
  return {
    id: occurrenceId('daily', date),
    todoId: 'daily',
    occurrenceDate: date,
    completedAt: null,
    actualMinutes: null,
    cancelled: false,
    changes: {},
    createdAt: DATE,
    updatedAt: DATE,
    deletedAt: null,
    ...overrides,
  };
}

const keys = (list: { key: string }[]) => list.map((instance) => instance.key);

describe('buildTodoInstances', () => {
  it('expands recurring to-dos and keeps one-off to-dos in range', () => {
    const oneOff = makeTodo({ id: 'oneOff', scheduledDate: '2026-03-11' });
    const dueOnly = makeTodo({ id: 'dueOnly', dueDate: '2026-03-12' });
    const outside = makeTodo({ id: 'outside', scheduledDate: '2026-04-01' });
    const instances = buildTodoInstances([daily, oneOff, dueOnly, outside], [], '2026-03-11', '2026-03-12');
    expect(keys(instances)).toEqual(['daily:2026-03-11', 'daily:2026-03-12', 'oneOff', 'dueOnly']);
    expect(instances[0]).toMatchObject({ id: 'daily', scheduledDate: '2026-03-11', occurrenceDate: '2026-03-11', completedAt: null });
  });

  it('applies completion, cancellation and changes of single occurrences', () => {
    const occurrences = [
      occurrence('2026-03-10', { completedAt: DATE }),
      occurrence('2026-03-11', { cancelled: true }),
      occurrence('2026-03-12', { changes: { title: 'Anglais (oral)', scheduledStart: '14:00' } }),
    ];
    const instances = buildTodoInstances([daily], occurrences, '2026-03-10', '2026-03-12');
    expect(keys(instances)).toEqual(['daily:2026-03-10', 'daily:2026-03-12']);
    expect(instances[0]?.completedAt).toBe(DATE);
    expect(instances[1]).toMatchObject({ title: 'Anglais (oral)', scheduledStart: '14:00' });
  });

  it('shows moved occurrences on their new day only', () => {
    const moved = [occurrence('2026-03-10', { changes: { scheduledDate: '2026-03-20' } })];
    expect(keys(buildTodoInstances([daily], moved, '2026-03-10', '2026-03-10'))).toEqual([]);
    const onNewDay = buildTodoInstances([daily], moved, '2026-03-20', '2026-03-20');
    expect(keys(onNewDay)).toEqual(['daily:2026-03-10', 'daily:2026-03-20']);
    expect(onNewDay.map((instance) => instance.scheduledDate)).toEqual(['2026-03-20', '2026-03-20']);
  });

  it('ignores deleted to-dos and deleted occurrence records', () => {
    const deletedOccurrence = [occurrence('2026-03-10', { cancelled: true, deletedAt: DATE })];
    expect(keys(buildTodoInstances([daily], deletedOccurrence, '2026-03-10', '2026-03-10'))).toEqual(['daily:2026-03-10']);
    expect(buildTodoInstances([{ ...daily, deletedAt: DATE }], [], '2026-03-10', '2026-03-10')).toEqual([]);
  });
});

describe('diffOccurrenceChanges', () => {
  it('keeps only fields that differ from the series, and a date move', () => {
    const input: TodoInput = {
      title: 'Anglais',
      categoryId: null,
      priority: 'mandatory',
      dueDate: null,
      scheduledDate: '2026-03-13',
      scheduledStart: '09:00',
      estimatedMinutes: null,
      recurrence: daily.recurrence,
    };
    expect(diffOccurrenceChanges(daily, '2026-03-12', input)).toEqual({ priority: 'mandatory', scheduledDate: '2026-03-13' });
    expect(diffOccurrenceChanges(daily, '2026-03-13', input)).toEqual({ priority: 'mandatory' });
  });
});
