import { MINUTES_PER_DAY, MINUTES_PER_HOUR } from '../config/constants';
import { minutesToTime } from '../dates/time-of-day';

export interface DropTimeInput {
  /** Position of the dropped item's top edge within the column, from 0 (top) to 1 (bottom). */
  offsetRatio: number;
  startHour: number;
  hourCount: number;
  /** Length of the dropped slot, so it never ends after midnight. */
  slotMinutes: number;
  snapMinutes: number;
}

/** Start time ("HH:mm") for an item dropped on an hour grid, snapped and kept within the day. */
export function snapDropStart({ offsetRatio, startHour, hourCount, slotMinutes, snapMinutes }: DropTimeInput): string {
  const minutes = startHour * MINUTES_PER_HOUR + offsetRatio * hourCount * MINUTES_PER_HOUR;
  const snapped = Math.round(minutes / snapMinutes) * snapMinutes;
  const latestStart = Math.floor((MINUTES_PER_DAY - slotMinutes) / snapMinutes) * snapMinutes;
  return minutesToTime(Math.min(Math.max(snapped, 0), latestStart));
}
