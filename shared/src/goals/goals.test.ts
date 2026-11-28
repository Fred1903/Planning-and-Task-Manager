import { describe, expect, it } from 'vitest';
import { makeCategory } from '../categories/test-fixtures';
import { makeTodo } from '../todos/test-fixtures';
import type { Goal } from '../types/goal';
import { computeGoalProgress } from './goal-progress';
import { validateGoalInput } from './goal-validation';
import { plannedMinutesOf, realizedMinutesOf, sumTime } from './time-accounting';

const DONE = '2026-03-10T20:00:00.000Z';
// Week of Monday 2026-03-09 to Sunday 2026-03-15.
const WEEK = { start: '2026-03-09', end: '2026-03-15' };
const categories = [
  makeCategory({ id: 'cours' }),
  makeCategory({ id: 'anglais', parentId: 'cours' }),
  makeCategory({ id: 'sport' }),
];

function goal(overrides: Partial<Goal>): Goal {
  return {
    id: 'goal',
    categoryId: 'anglais',
    unit: 'time',
    target: 180,
    period: 'week',
    beforeWeekday: null,
    createdAt: DONE,
    updatedAt: DONE,
    deletedAt: null,
    ...overrides,
  };
}

describe('time accounting', () => {
  it('counts the slot or estimate as planned, and only checked to-dos as realized', () => {
    const timed = makeTodo({ id: 't', scheduledStart: '09:00', estimatedMinutes: 60 });
    expect(plannedMinutesOf(timed)).toBe(60);
    expect(realizedMinutesOf(timed)).toBe(0);
    expect(realizedMinutesOf({ ...timed, completedAt: DONE })).toBe(60);
    expect(realizedMinutesOf({ ...timed, completedAt: DONE, actualMinutes: 45 })).toBe(45);
    expect(plannedMinutesOf(makeTodo({ id: 'u' }))).toBe(0);
  });

  it('sums planned and realized time', () => {
    const list = [
      makeTodo({ id: 'a', estimatedMinutes: 60, completedAt: DONE, actualMinutes: 30 }),
      makeTodo({ id: 'b', estimatedMinutes: 45 }),
    ];
    expect(sumTime(list)).toEqual({ plannedMinutes: 105, realizedMinutes: 30 });
    expect(sumTime([])).toEqual({ plannedMinutes: 0, realizedMinutes: 0 });
  });
});

describe('computeGoalProgress', () => {
  const instances = [
    makeTodo({ id: 'mon', categoryId: 'anglais', scheduledDate: '2026-03-09', estimatedMinutes: 60, completedAt: DONE }),
    makeTodo({ id: 'tue', categoryId: 'anglais', scheduledDate: '2026-03-10', estimatedMinutes: 60, completedAt: DONE, actualMinutes: 90 }),
    makeTodo({ id: 'wed', categoryId: 'anglais', scheduledDate: '2026-03-11', estimatedMinutes: 60 }),
    makeTodo({ id: 'fri', categoryId: 'anglais', scheduledDate: '2026-03-13', estimatedMinutes: 60, completedAt: DONE }),
    makeTodo({ id: 'sport', categoryId: 'sport', scheduledDate: '2026-03-10', completedAt: DONE }),
  ];

  it('sums checked time only, with corrected durations', () => {
    expect(computeGoalProgress(goal({}), instances, WEEK, categories)).toMatchObject({
      planned: 240,
      realized: 210,
      percent: 100,
      countedUntil: '2026-03-15',
    });
  });

  it('counts only days before the deadline weekday', () => {
    const beforeThursday = computeGoalProgress(goal({ beforeWeekday: 4 }), instances, WEEK, categories);
    expect(beforeThursday).toMatchObject({ planned: 180, realized: 150, percent: 83, countedUntil: '2026-03-11' });
  });

  it('counts sessions, including sub-categories for a top-level goal', () => {
    const sessions = computeGoalProgress(goal({ categoryId: 'cours', unit: 'sessions', target: 4 }), instances, WEEK, categories);
    expect(sessions).toMatchObject({ planned: 4, realized: 3, percent: 75 });
  });
});

describe('validateGoalInput', () => {
  const valid = { categoryId: 'anglais', unit: 'time' as const, target: 180, period: 'week' as const, beforeWeekday: null };

  it('accepts a valid goal and rejects inconsistent ones', () => {
    expect(validateGoalInput(valid, categories)).toEqual([]);
    expect(validateGoalInput({ ...valid, categoryId: 'nope' }, categories)).toEqual(['categoryNotFound']);
    expect(validateGoalInput({ ...valid, target: 0 }, categories)).toEqual(['invalidTarget']);
    expect(validateGoalInput({ ...valid, unit: 'sessions', target: 2.5 }, categories)).toEqual(['invalidTarget']);
    expect(validateGoalInput({ ...valid, beforeWeekday: 1 }, categories)).toEqual(['invalidBeforeWeekday']);
    expect(validateGoalInput({ ...valid, period: 'month', beforeWeekday: 4 }, categories)).toEqual(['invalidBeforeWeekday']);
  });
});
