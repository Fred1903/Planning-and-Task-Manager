import { describe, expect, it } from 'vitest';
import { makeCategory } from '../categories/test-fixtures';
import { makeTodo } from '../todos/test-fixtures';
import type { Goal } from '../types/goal';
import { buildWeekReview } from './week-review';

const DONE = '2026-03-10T20:00:00.000Z';
const WEEK = { start: '2026-03-09', end: '2026-03-15' };
const categories = [
  makeCategory({ id: 'cours', name: 'Cours', color: '#111111' }),
  makeCategory({ id: 'anglais', name: 'Anglais', parentId: 'cours', color: '#222222' }),
  makeCategory({ id: 'maths', name: 'Maths', parentId: 'cours' }),
  makeCategory({ id: 'sport', name: 'Sport' }),
  makeCategory({ id: 'travail', name: 'Travail' }),
];
const englishGoal: Goal = {
  id: 'g',
  categoryId: 'anglais',
  unit: 'time',
  target: 180,
  period: 'week',
  beforeWeekday: null,
  createdAt: DONE,
  updatedAt: DONE,
  deletedAt: null,
};

const instances = [
  makeTodo({ id: 'en1', categoryId: 'anglais', scheduledDate: '2026-03-09', estimatedMinutes: 90, completedAt: DONE }),
  makeTodo({ id: 'en2', categoryId: 'anglais', scheduledDate: '2026-03-11', estimatedMinutes: 90 }),
  makeTodo({ id: 'math', categoryId: 'maths', scheduledDate: '2026-03-10', completedAt: DONE }),
  makeTodo({ id: 'run', categoryId: 'sport', scheduledDate: '2026-03-12', estimatedMinutes: 45, completedAt: DONE }),
  makeTodo({ id: 'loose', dueDate: '2026-03-14' }),
  makeTodo({ id: 'nextWeek', categoryId: 'sport', scheduledDate: '2026-03-16' }),
];

describe('buildWeekReview', () => {
  const review = buildWeekReview(instances, [englishGoal], categories, WEEK);

  it('lists categories in tree order with sub-categories, skipping empty ones', () => {
    expect(review.rows.map((row) => [row.categoryId, row.depth])).toEqual([
      ['cours', 0],
      ['anglais', 1],
      ['maths', 1],
      ['sport', 0],
      [null, 0],
    ]);
    expect(review.rows[1]).toMatchObject({ rootName: 'Cours', subName: 'Anglais', color: '#222222' });
  });

  it('compares planned and realized time and to-dos per category', () => {
    expect(review.rows[0]).toMatchObject({ plannedMinutes: 180, realizedMinutes: 90, plannedCount: 3, doneCount: 2 });
    expect(review.rows[1]?.goal).toEqual({ unit: 'time', target: 180, realized: 90, percent: 50 });
    expect(review.totals).toEqual({ plannedMinutes: 225, realizedMinutes: 135, totalCount: 5, doneCount: 3 });
  });

  it('builds factual insights only', () => {
    expect(review.insights).toEqual([
      { type: 'goalProgress', label: expect.objectContaining({ categoryId: 'anglais' }), goal: review.rows[1]?.goal },
      { type: 'allDone', label: expect.objectContaining({ categoryId: 'maths' }), count: 1 },
      { type: 'allDone', label: expect.objectContaining({ categoryId: 'sport' }), count: 1 },
      { type: 'tasksDone', done: 3, total: 5 },
    ]);
  });

  it('does not say a category is all done when one of its sub-categories has a goal', () => {
    const onlyEnglishDone = [instances[0]!];
    const insights = buildWeekReview(onlyEnglishDone, [englishGoal], categories, WEEK).insights;
    expect(insights.map((insight) => insight.type)).toEqual(['goalProgress', 'tasksDone']);
  });

  it('reports a reached goal', () => {
    const reached = buildWeekReview(instances, [{ ...englishGoal, target: 90 }], categories, WEEK);
    expect(reached.insights[0]).toMatchObject({ type: 'goalReached' });
  });
});
