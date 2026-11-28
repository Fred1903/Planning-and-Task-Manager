import { getCategoryPath } from '../categories/category-path';
import { getSlotMinutes } from '../day/day-plan';
import { timeToMinutes } from '../dates/time-of-day';
import { dayOf, plannedMinutesOf } from '../goals/time-accounting';
import type { CalendarEventSlot } from '../types/calendar-event';
import type { Category } from '../types/category';
import type { PlannerSettings } from '../types/planner';
import type { Todo } from '../types/todo';

/** Suggested start times are multiples of this many minutes. */
export const PLANNER_STEP_MINUTES = 15;

interface Interval {
  start: number;
  end: number;
}

/** What is already on a day: occupied intervals, planned time, categories present. */
export interface DayState {
  busy: Interval[];
  load: number;
  rootCategories: Set<string>;
}

export function initialDayStates(
  days: readonly string[],
  instances: readonly Todo[],
  events: readonly CalendarEventSlot[],
  categories: readonly Category[],
): Map<string, DayState> {
  const states = new Map(days.map((day): [string, DayState] => [day, { busy: [], load: 0, rootCategories: new Set() }]));
  for (const todo of instances) {
    const state = states.get(dayOf(todo) ?? '');
    if (state === undefined || todo.deletedAt !== null) continue;
    state.load += plannedMinutesOf(todo);
    const rootId = getCategoryPath(todo.categoryId, categories)?.root.id;
    if (rootId !== undefined) state.rootCategories.add(rootId);
    if (todo.scheduledStart !== null) {
      const start = timeToMinutes(todo.scheduledStart);
      state.busy.push({ start, end: start + getSlotMinutes(todo) });
    }
  }
  // Timed calendar events block their slot; all-day ones (birthdays, holidays…) do not.
  for (const slot of events) {
    const state = states.get(slot.day);
    if (state === undefined || slot.startTime === null || slot.endTime === null) continue;
    const interval = { start: timeToMinutes(slot.startTime), end: timeToMinutes(slot.endTime) };
    state.busy.push(interval);
    state.load += interval.end - interval.start;
  }
  return states;
}

/**
 * Earliest start (minutes) for an activity of `minutes` within the day window, after
 * `earliest`, keeping `breakMinutes` free before and after every busy interval. Null if none.
 */
export function findFreeSlot(state: DayState, minutes: number, settings: PlannerSettings, earliest: number): number | null {
  const windowStart = Math.max(timeToMinutes(settings.dayStart), earliest);
  const firstStart = Math.ceil(windowStart / PLANNER_STEP_MINUTES) * PLANNER_STEP_MINUTES;
  for (let start = firstStart; start + minutes <= timeToMinutes(settings.dayEnd); start += PLANNER_STEP_MINUTES) {
    const clashes = state.busy.some(
      (interval) => start - settings.breakMinutes < interval.end && start + minutes + settings.breakMinutes > interval.start,
    );
    if (!clashes) return start;
  }
  return null;
}
