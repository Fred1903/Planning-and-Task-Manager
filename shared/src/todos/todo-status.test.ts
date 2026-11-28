import { describe, expect, it } from 'vitest';
import { compareTodos, getDueBucket, isTodoOverdue } from './todo-status';
import { makeTodo } from './test-fixtures';

const TODAY = '2026-03-10';
const DONE = '2026-03-09T10:00:00.000Z';

describe('isTodoOverdue', () => {
  it('is true only for open to-dos with a past due date', () => {
    expect(isTodoOverdue(makeTodo({ id: 'a', dueDate: '2026-03-09' }), TODAY)).toBe(true);
    expect(isTodoOverdue(makeTodo({ id: 'b', dueDate: '2026-03-09', completedAt: DONE }), TODAY)).toBe(false);
    expect(isTodoOverdue(makeTodo({ id: 'c', dueDate: TODAY }), TODAY)).toBe(false);
    expect(isTodoOverdue(makeTodo({ id: 'd' }), TODAY)).toBe(false);
  });
});

describe('getDueBucket', () => {
  it.each([
    [null, null, 'none'],
    ['2026-03-01', null, 'overdue'],
    ['2026-03-01', DONE, 'past'],
    [TODAY, null, 'today'],
    ['2026-03-17', null, 'soon'],
    ['2026-03-18', null, 'later'],
  ] as const)('due %s, completed %s → %s', (dueDate, completedAt, bucket) => {
    expect(getDueBucket(makeTodo({ id: 'x', dueDate, completedAt }), TODAY)).toBe(bucket);
  });
});

describe('compareTodos', () => {
  it('sorts open first, then by priority, due date and creation', () => {
    const todos = [
      makeTodo({ id: 'done', priority: 'mandatory', completedAt: DONE }),
      makeTodo({ id: 'optional', priority: 'optional' }),
      makeTodo({ id: 'noDue' }),
      makeTodo({ id: 'dueLate', dueDate: '2026-04-01' }),
      makeTodo({ id: 'dueSoon', dueDate: '2026-03-11' }),
      makeTodo({ id: 'mandatory', priority: 'mandatory' }),
      makeTodo({ id: 'noDueOlder', createdAt: '2025-12-01T00:00:00.000Z' }),
    ];

    expect([...todos].sort(compareTodos).map((todo) => todo.id)).toEqual([
      'mandatory',
      'dueSoon',
      'dueLate',
      'noDueOlder',
      'noDue',
      'optional',
      'done',
    ]);
  });
});
