import { describe, expect, it } from 'vitest';
import { makeTodo } from '../todos/test-fixtures';
import { timeByMonth } from './month-totals';

const DONE = '2026-03-10T20:00:00.000Z';

describe('timeByMonth', () => {
  it('sums planned and realized time per month of the year', () => {
    const todos = [
      makeTodo({ id: 'a', scheduledDate: '2026-03-10', estimatedMinutes: 60, completedAt: DONE }),
      makeTodo({ id: 'b', scheduledDate: '2026-03-31', estimatedMinutes: 30 }),
      makeTodo({ id: 'c', dueDate: '2026-12-01', estimatedMinutes: 15, completedAt: DONE }),
      makeTodo({ id: 'other-year', scheduledDate: '2025-03-10', estimatedMinutes: 60 }),
      makeTodo({ id: 'deleted', scheduledDate: '2026-03-10', estimatedMinutes: 60, deletedAt: DONE }),
    ];
    const months = timeByMonth(todos, '2026-07-04');
    expect(months).toHaveLength(12);
    expect(months[0]).toEqual({ monthStart: '2026-01-01', plannedMinutes: 0, realizedMinutes: 0 });
    expect(months[2]).toEqual({ monthStart: '2026-03-01', plannedMinutes: 90, realizedMinutes: 60 });
    expect(months[11]).toEqual({ monthStart: '2026-12-01', plannedMinutes: 15, realizedMinutes: 15 });
  });
});
