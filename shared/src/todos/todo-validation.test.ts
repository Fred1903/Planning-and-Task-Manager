import { describe, expect, it } from 'vitest';
import { makeCategory } from '../categories/test-fixtures';
import { TODO_ESTIMATE_MAX_MINUTES, TODO_TITLE_MAX_LENGTH } from '../config/constants';
import type { TodoInput } from '../types/todo';
import { validateTodoInput } from './todo-validation';

const categories = [
  makeCategory({ id: 'cours' }),
  makeCategory({ id: 'anglais', parentId: 'cours' }),
  makeCategory({ id: 'old', deletedAt: '2026-02-01T00:00:00.000Z' }),
];

const valid: TodoInput = {
  title: 'Lire le chapitre 3',
  categoryId: 'anglais',
  priority: 'important',
  dueDate: '2026-03-10',
  scheduledDate: null,
  scheduledStart: null,
  estimatedMinutes: 45,
  recurrence: null,
};

describe('validateTodoInput', () => {
  it('accepts a valid to-do, with or without optional fields', () => {
    expect(validateTodoInput(valid, categories)).toEqual([]);
    expect(
      validateTodoInput(
        { ...valid, categoryId: null, dueDate: null, estimatedMinutes: null },
        categories,
      ),
    ).toEqual([]);
  });

  it('rejects an empty or too long title', () => {
    expect(validateTodoInput({ ...valid, title: '  ' }, categories)).toEqual(['titleRequired']);
    const longTitle = 'x'.repeat(TODO_TITLE_MAX_LENGTH + 1);
    expect(validateTodoInput({ ...valid, title: longTitle }, categories)).toEqual(['titleTooLong']);
  });

  it('rejects invalid dates', () => {
    expect(validateTodoInput({ ...valid, dueDate: '2026-02-30' }, categories)).toEqual(['invalidDueDate']);
    expect(validateTodoInput({ ...valid, scheduledDate: '10/03/2026' }, categories)).toEqual([
      'invalidScheduledDate',
    ]);
  });

  it('accepts a timed to-do and rejects invalid time slots', () => {
    const timed = { ...valid, scheduledDate: '2026-03-10', scheduledStart: '09:30' };
    expect(validateTodoInput(timed, categories)).toEqual([]);
    expect(validateTodoInput({ ...timed, scheduledStart: '9h30' }, categories)).toEqual(['invalidStartTime']);
    expect(validateTodoInput({ ...timed, scheduledDate: null }, categories)).toEqual(['startTimeWithoutDate']);
    expect(
      validateTodoInput({ ...timed, scheduledStart: '23:30', estimatedMinutes: 60 }, categories),
    ).toEqual(['endsAfterMidnight']);
    expect(
      validateTodoInput({ ...timed, scheduledStart: '23:30', estimatedMinutes: null }, categories),
    ).toEqual([]);
  });

  it('validates recurrence rules', () => {
    const weekly = { frequency: 'weekly', interval: 1, weekdays: [2, 4], until: null } as const;
    const planned = { ...valid, scheduledDate: '2026-03-10', recurrence: { ...weekly, weekdays: [...weekly.weekdays] } };
    expect(validateTodoInput(planned, categories)).toEqual([]);
    expect(validateTodoInput({ ...planned, scheduledDate: null }, categories)).toEqual(['recurrenceWithoutDate']);
    for (const recurrence of [
      { ...planned.recurrence, interval: 0 },
      { ...planned.recurrence, until: '2026-03-01' },
      { ...planned.recurrence, frequency: 'daily' as const },
    ]) {
      expect(validateTodoInput({ ...planned, recurrence }, categories)).toEqual(['invalidRecurrence']);
    }
  });

  it('rejects non-positive, fractional or too large estimates', () => {
    for (const estimatedMinutes of [0, -5, 1.5, TODO_ESTIMATE_MAX_MINUTES + 1]) {
      expect(validateTodoInput({ ...valid, estimatedMinutes }, categories)).toEqual(['invalidEstimate']);
    }
  });

  it('rejects a missing or deleted category', () => {
    expect(validateTodoInput({ ...valid, categoryId: 'nope' }, categories)).toEqual(['categoryNotFound']);
    expect(validateTodoInput({ ...valid, categoryId: 'old' }, categories)).toEqual(['categoryNotFound']);
  });
});
