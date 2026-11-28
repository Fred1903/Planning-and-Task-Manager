import { MINUTES_PER_DAY } from '../config/constants';
import { isValidTime, timeToMinutes } from '../dates/time-of-day';
import type { PlannerSettings } from '../types/planner';

/** Starting values of the planning limits; all editable in Settings. */
export const DEFAULT_PLANNER_SETTINGS: PlannerSettings = {
  dayStart: '08:00',
  dayEnd: '21:00',
  maxMinutesPerDay: 6 * 60,
  sessionMinutes: 60,
  breakMinutes: 15,
  maxActivitiesPerDay: 4,
};

const MAX_ACTIVITIES = 20;
const isPositiveInt = (value: unknown, max: number) =>
  typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= max;

export function isValidPlannerSettings(settings: PlannerSettings): boolean {
  return (
    isValidTime(settings.dayStart) &&
    isValidTime(settings.dayEnd) &&
    timeToMinutes(settings.dayStart) < timeToMinutes(settings.dayEnd) &&
    isPositiveInt(settings.maxMinutesPerDay, MINUTES_PER_DAY) &&
    isPositiveInt(settings.sessionMinutes, MINUTES_PER_DAY) &&
    typeof settings.breakMinutes === 'number' &&
    Number.isInteger(settings.breakMinutes) &&
    settings.breakMinutes >= 0 &&
    settings.breakMinutes < MINUTES_PER_DAY &&
    isPositiveInt(settings.maxActivitiesPerDay, MAX_ACTIVITIES)
  );
}

/** Reads stored settings, falling back to defaults for anything missing or invalid. */
export function parsePlannerSettings(json: string | undefined): PlannerSettings {
  if (json === undefined) return DEFAULT_PLANNER_SETTINGS;
  try {
    const parsed: unknown = JSON.parse(json);
    const merged = { ...DEFAULT_PLANNER_SETTINGS, ...(typeof parsed === 'object' && parsed !== null ? parsed : {}) };
    return isValidPlannerSettings(merged) ? merged : DEFAULT_PLANNER_SETTINGS;
  } catch {
    return DEFAULT_PLANNER_SETTINGS;
  }
}
