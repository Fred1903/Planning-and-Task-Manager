import { describe, expect, it } from 'vitest';
import { makeCategory } from '../categories/test-fixtures';
import { makeTodo } from '../todos/test-fixtures';
import type { CalendarEvent, CalendarEventSlot } from '../types/calendar-event';
import type { Goal } from '../types/goal';
import { DEFAULT_PLANNER_SETTINGS, isValidPlannerSettings, parsePlannerSettings } from './planner-settings';
import { proposeSchedule, type PlannerInput } from './schedule-planner';

const STAMP = '2026-01-01T00:00:00.000Z';
// Monday 2026-03-09 to Sunday 2026-03-15.
const WEEK = { start: '2026-03-09', end: '2026-03-15' };
const categories = [
  makeCategory({ id: 'cours', name: 'Cours' }),
  makeCategory({ id: 'anglais', name: 'Anglais', parentId: 'cours' }),
  makeCategory({ id: 'sport', name: 'Sport' }),
];
const englishGoal: Goal = {
  id: 'english',
  categoryId: 'anglais',
  unit: 'time',
  target: 180,
  period: 'week',
  beforeWeekday: null,
  createdAt: STAMP,
  updatedAt: STAMP,
  deletedAt: null,
};

function plan(overrides: Partial<PlannerInput>) {
  return proposeSchedule({
    week: WEEK,
    today: '2026-03-09',
    nowMinutes: 7 * 60,
    goals: [englishGoal],
    instances: [],
    todos: [],
    events: [],
    categories,
    settings: DEFAULT_PLANNER_SETTINGS,
    ...overrides,
  });
}
const placed = (proposal: ReturnType<typeof plan>) => proposal.suggestions.map((s) => [s.day, s.start, s.minutes]);

function eventSlot(day: string, startTime: string, endTime: string): CalendarEventSlot {
  const event: CalendarEvent = { id: 'e', title: 'Google', allDay: false, start: '', end: '', createdAt: STAMP, updatedAt: STAMP, deletedAt: null };
  return { event, day, startTime, endTime };
}

describe('proposeSchedule', () => {
  it('splits a time goal into short sessions spread over different days', () => {
    expect(placed(plan({}))).toEqual([
      ['2026-03-09', '08:00', 60],
      ['2026-03-10', '08:00', 60],
      ['2026-03-11', '08:00', 60],
    ]);
  });

  it('only suggests what is still missing', () => {
    const planned = [makeTodo({ id: 'p', categoryId: 'anglais', scheduledDate: '2026-03-12', scheduledStart: '18:00', estimatedMinutes: 120 })];
    expect(plan({ instances: planned }).suggestions.map((s) => s.minutes)).toEqual([60]);
  });

  it('respects a "before" deadline', () => {
    const days = plan({ goals: [{ ...englishGoal, target: 240, beforeWeekday: 4 }] }).suggestions.map((s) => s.day);
    expect(days.every((day) => day <= '2026-03-11')).toBe(true);
    expect(days).toHaveLength(4);
  });

  it('never overlaps calendar events or activities, and keeps a break around them', () => {
    const events = [eventSlot('2026-03-09', '08:00', '12:00')];
    const instances = [makeTodo({ id: 'class', categoryId: 'sport', scheduledDate: '2026-03-10', scheduledStart: '08:00', estimatedMinutes: 60 })];
    const proposal = plan({ goals: [{ ...englishGoal, target: 60 }], events, instances, today: '2026-03-09' });
    expect(placed(proposal)).toEqual([['2026-03-11', '08:00', 60]]);
    const busyMonday = plan({ goals: [{ ...englishGoal, target: 60 }], events: [eventSlot('2026-03-09', '08:00', '12:00')], today: '2026-03-15' });
    expect(busyMonday.suggestions).toHaveLength(1);
    const onlyMonday = plan({ week: { start: '2026-03-09', end: '2026-03-09' }, goals: [{ ...englishGoal, target: 60 }], events });
    expect(placed(onlyMonday)).toEqual([['2026-03-09', '12:15', 60]]);
  });

  it('never suggests in the past', () => {
    const proposal = plan({ week: { start: '2026-03-09', end: '2026-03-09' }, goals: [{ ...englishGoal, target: 60 }], nowMinutes: 14 * 60 + 5 });
    expect(placed(proposal)).toEqual([['2026-03-09', '14:15', 60]]);
  });

  it('respects the daily load cap and reports what cannot be placed', () => {
    const settings = { ...DEFAULT_PLANNER_SETTINGS, maxMinutesPerDay: 60 };
    const proposal = plan({ week: { start: '2026-03-09', end: '2026-03-10' }, settings });
    expect(proposal.suggestions).toHaveLength(2);
    expect(proposal.unplaced).toEqual([{ title: 'Anglais', minutes: 60, deadline: '2026-03-10' }]);
  });

  it('limits the number of different activities per day', () => {
    const settings = { ...DEFAULT_PLANNER_SETTINGS, maxActivitiesPerDay: 1 };
    const instances = [makeTodo({ id: 'run', categoryId: 'sport', scheduledDate: '2026-03-09', scheduledStart: '18:00' })];
    const proposal = plan({ week: { start: '2026-03-09', end: '2026-03-10' }, goals: [{ ...englishGoal, target: 60 }], instances, settings });
    expect(placed(proposal)).toEqual([['2026-03-10', '08:00', 60]]);
  });

  it('plans unplanned to-dos due this week before their due date, with their estimate', () => {
    const todos = [makeTodo({ id: 'essay', title: 'Rendre le devoir', categoryId: 'cours', dueDate: '2026-03-10', estimatedMinutes: 90, priority: 'mandatory' })];
    const proposal = plan({ goals: [], todos });
    expect(proposal.suggestions).toEqual([
      expect.objectContaining({ title: 'Rendre le devoir', day: '2026-03-09', minutes: 90, source: { kind: 'todo', todoId: 'essay' } }),
    ]);
  });
});

describe('planner settings', () => {
  it('validates and parses settings safely', () => {
    expect(isValidPlannerSettings(DEFAULT_PLANNER_SETTINGS)).toBe(true);
    expect(isValidPlannerSettings({ ...DEFAULT_PLANNER_SETTINGS, dayEnd: '07:00' })).toBe(false);
    expect(parsePlannerSettings('{"sessionMinutes": 45}').sessionMinutes).toBe(45);
    expect(parsePlannerSettings('{"sessionMinutes": -1}')).toEqual(DEFAULT_PLANNER_SETTINGS);
  });
});
