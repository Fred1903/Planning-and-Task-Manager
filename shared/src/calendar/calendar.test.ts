import { describe, expect, it } from 'vitest';
import { makeCategory } from '../categories/test-fixtures';
import { makeTodo } from '../todos/test-fixtures';
import { addMonthsToLocalDate, eachDay, monthGridRange, weekRange, yearRange } from './calendar-range';
import { plannedMinutesByRootCategory } from './category-minutes';

describe('calendar ranges', () => {
  it('computes Monday-to-Sunday weeks, including across months', () => {
    expect(weekRange('2026-03-10')).toEqual({ start: '2026-03-09', end: '2026-03-15' });
    expect(weekRange('2026-03-01')).toEqual({ start: '2026-02-23', end: '2026-03-01' });
  });

  it('covers a month with full weeks', () => {
    const range = monthGridRange('2026-03-10');
    expect(range).toEqual({ start: '2026-02-23', end: '2026-04-05' });
    expect(eachDay(range)).toHaveLength(42);
  });

  it('computes years and adds months safely at month ends', () => {
    expect(yearRange('2026-07-14')).toEqual({ start: '2026-01-01', end: '2026-12-31' });
    expect(addMonthsToLocalDate('2026-01-31', 1)).toBe('2026-02-28');
  });
});

describe('plannedMinutesByRootCategory', () => {
  it('sums slot minutes per top-level category, largest first', () => {
    const categories = [
      makeCategory({ id: 'cours' }),
      makeCategory({ id: 'anglais', parentId: 'cours' }),
      makeCategory({ id: 'sport' }),
    ];
    const instances = [
      makeTodo({ id: 'a', categoryId: 'anglais', scheduledStart: '09:00', estimatedMinutes: 60 }),
      makeTodo({ id: 'b', categoryId: 'cours', scheduledStart: '11:00' }),
      makeTodo({ id: 'c', categoryId: 'sport', estimatedMinutes: 45 }),
      makeTodo({ id: 'd', categoryId: 'sport' }),
      makeTodo({ id: 'e', estimatedMinutes: 20 }),
    ];
    expect(plannedMinutesByRootCategory(instances, categories)).toEqual([
      { rootCategoryId: 'cours', minutes: 90 },
      { rootCategoryId: 'sport', minutes: 45 },
      { rootCategoryId: null, minutes: 20 },
    ]);
  });
});
