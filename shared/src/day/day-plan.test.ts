import { describe, expect, it } from 'vitest';
import { makeTodo } from '../todos/test-fixtures';
import {
  getDayProgress,
  getNextTimedTodo,
  getOverdueTodos,
  getTodosForDay,
  groupDayTodosByPriority,
} from './day-plan';

const DAY = '2026-03-10';
const DONE = '2026-03-10T08:00:00.000Z';
const ids = (list: { id: string }[]) => list.map((todo) => todo.id);

const todos = [
  makeTodo({ id: 'planned', scheduledDate: DAY }),
  makeTodo({ id: 'timed', scheduledDate: DAY, scheduledStart: '14:00', estimatedMinutes: 60 }),
  makeTodo({ id: 'dueToday', dueDate: DAY }),
  makeTodo({ id: 'dueTodayPlannedElsewhere', dueDate: DAY, scheduledDate: '2026-03-09' }),
  makeTodo({ id: 'otherDay', scheduledDate: '2026-03-11' }),
  makeTodo({ id: 'deleted', scheduledDate: DAY, deletedAt: DONE }),
  makeTodo({ id: 'loose' }),
];

describe('getTodosForDay', () => {
  it('keeps planned to-dos and unplanned ones due that day', () => {
    expect(ids(getTodosForDay(todos, DAY))).toEqual(['planned', 'timed', 'dueToday']);
  });
});

describe('getOverdueTodos', () => {
  it('returns open to-dos planned on a past day or unplanned and past due', () => {
    const list = [
      makeTodo({ id: 'plannedYesterday', scheduledDate: '2026-03-09' }),
      makeTodo({ id: 'pastDue', dueDate: '2026-03-01' }),
      makeTodo({ id: 'pastDueButPlannedLater', dueDate: '2026-03-01', scheduledDate: '2026-03-12' }),
      makeTodo({ id: 'doneYesterday', scheduledDate: '2026-03-09', completedAt: DONE }),
      makeTodo({ id: 'today', scheduledDate: DAY }),
    ];
    expect(ids(getOverdueTodos(list, DAY)).sort()).toEqual(['pastDue', 'plannedYesterday']);
  });
});

describe('getDayProgress', () => {
  it('counts done to-dos and rounds the percentage', () => {
    const list = [
      makeTodo({ id: 'a', completedAt: DONE }),
      makeTodo({ id: 'b' }),
      makeTodo({ id: 'c' }),
    ];
    expect(getDayProgress(list)).toEqual({ total: 3, done: 1, percent: 33 });
    expect(getDayProgress([])).toEqual({ total: 0, done: 0, percent: 0 });
  });
});

describe('groupDayTodosByPriority', () => {
  it('groups by priority, timed to-dos first by start time, empty groups omitted', () => {
    const list = [
      makeTodo({ id: 'untimed', priority: 'important' }),
      makeTodo({ id: 'late', priority: 'important', scheduledDate: DAY, scheduledStart: '16:00' }),
      makeTodo({ id: 'early', priority: 'important', scheduledDate: DAY, scheduledStart: '08:00' }),
      makeTodo({ id: 'class', priority: 'mandatory', scheduledDate: DAY, scheduledStart: '10:00' }),
    ];
    const groups = groupDayTodosByPriority(list);
    expect(groups.map((group) => group.priority)).toEqual(['mandatory', 'important']);
    expect(ids(groups[1]?.todos ?? [])).toEqual(['early', 'late', 'untimed']);
  });
});

describe('getNextTimedTodo', () => {
  const list = [
    makeTodo({ id: 'morning', scheduledDate: DAY, scheduledStart: '09:00', estimatedMinutes: 60 }),
    makeTodo({ id: 'noon', scheduledDate: DAY, scheduledStart: '12:00' }),
    makeTodo({ id: 'doneAfternoon', scheduledDate: DAY, scheduledStart: '15:00', completedAt: DONE }),
  ];

  it('returns the activity in progress, then the next one', () => {
    expect(getNextTimedTodo(list, 9 * 60 + 30)?.id).toBe('morning');
    expect(getNextTimedTodo(list, 10 * 60)?.id).toBe('noon');
  });

  it('skips completed activities and returns null when nothing is left', () => {
    expect(getNextTimedTodo(list, 13 * 60)).toBeNull();
  });
});
