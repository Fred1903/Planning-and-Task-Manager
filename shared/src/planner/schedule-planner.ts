import { getCategoryPath } from '../categories/category-path';
import { eachDay, type DateRange } from '../calendar/calendar-range';
import { minutesToTime } from '../dates/time-of-day';
import type { CalendarEventSlot } from '../types/calendar-event';
import type { Category } from '../types/category';
import type { Goal } from '../types/goal';
import type { PlannerSettings, ScheduleProposal, ScheduleSuggestion, UnplacedItem } from '../types/planner';
import type { Todo } from '../types/todo';
import { findFreeSlot, initialDayStates, type DayState } from './day-capacity';
import { buildDemand, type DemandItem } from './planner-demand';

export interface PlannerInput {
  week: DateRange;
  today: string;
  /** Current minute of today: nothing is suggested in the past. */
  nowMinutes: number;
  goals: readonly Goal[];
  /** To-dos shown in the week (recurring ones expanded). */
  instances: readonly Todo[];
  /** All to-dos, for the unplanned ones due this week. */
  todos: readonly Todo[];
  events: readonly CalendarEventSlot[];
  categories: readonly Category[];
  settings: PlannerSettings;
}

function fitsDay(state: DayState, minutes: number, rootId: string | null, settings: PlannerSettings): boolean {
  const addsCategory = rootId !== null && !state.rootCategories.has(rootId);
  return (
    state.load + minutes <= settings.maxMinutesPerDay &&
    (!addsCategory || state.rootCategories.size < settings.maxActivitiesPerDay)
  );
}

/**
 * Suggests time slots for the week's missing goal sessions and due unplanned to-dos.
 * Never over existing activities or calendar events (prayers may overlap), with breaks
 * around activities, a daily load cap, few category switches, deadlines respected, and
 * sessions of a category spread over different days, least loaded days first.
 */
export function proposeSchedule(input: PlannerInput): ScheduleProposal {
  const { week, today, nowMinutes, categories, settings } = input;
  const days = eachDay(week).filter((day) => day >= today);
  const states = initialDayStates(days, input.instances, input.events, categories);
  const suggestions: ScheduleSuggestion[] = [];
  const unplaced: UnplacedItem[] = [];

  const place = (item: DemandItem): boolean => {
    const rootId = getCategoryPath(item.categoryId, categories)?.root.id ?? null;
    const candidates = days
      .filter((day) => day <= item.deadline)
      .flatMap((day) => {
        const state = states.get(day);
        return state !== undefined && fitsDay(state, item.minutes, rootId, settings) ? [{ day, state }] : [];
      })
      .sort(
        (a, b) =>
          Number(rootId !== null && a.state.rootCategories.has(rootId)) - Number(rootId !== null && b.state.rootCategories.has(rootId)) ||
          a.state.load - b.state.load ||
          a.day.localeCompare(b.day),
      );
    for (const { day, state } of candidates) {
      const start = findFreeSlot(state, item.minutes, settings, day === today ? nowMinutes : 0);
      if (start === null) continue;
      state.busy.push({ start, end: start + item.minutes });
      state.load += item.minutes;
      if (rootId !== null) state.rootCategories.add(rootId);
      suggestions.push({
        id: item.key,
        title: item.title,
        categoryId: item.categoryId,
        priority: item.priority,
        day,
        start: minutesToTime(start),
        minutes: item.minutes,
        source: item.source,
      });
      return true;
    }
    return false;
  };

  for (const item of buildDemand(input.goals, input.instances, input.todos, week, categories, settings)) {
    if (!place(item)) unplaced.push({ title: item.title, minutes: item.minutes, deadline: item.deadline });
  }
  suggestions.sort((a, b) => a.day.localeCompare(b.day) || a.start.localeCompare(b.start));
  return { suggestions, unplaced };
}
