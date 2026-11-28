import { addDaysToLocalDate, toLocalDate } from '../dates/local-date';
import { minutesSinceMidnight, minutesToTime } from '../dates/time-of-day';
import { MINUTES_PER_DAY } from '../config/constants';
import type { CalendarEvent, CalendarEventSlot } from '../types/calendar-event';
import type { DateRange } from './calendar-range';
import { eachDay } from './calendar-range';

function timedSlots(event: CalendarEvent, range: DateRange): CalendarEventSlot[] {
  const start = new Date(event.start);
  const end = new Date(event.end);
  const firstDay = toLocalDate(start);
  // An event ending exactly at midnight does not spill over to the next day.
  const lastDay = end > start && minutesSinceMidnight(end) === 0 ? addDaysToLocalDate(toLocalDate(end), -1) : toLocalDate(end);
  const from = firstDay > range.start ? firstDay : range.start;
  const to = lastDay < range.end ? lastDay : range.end;
  if (from > to) return [];
  return eachDay({ start: from, end: to }).map((day) => ({
    event,
    day,
    startTime: day === firstDay ? minutesToTime(minutesSinceMidnight(start)) : minutesToTime(0),
    endTime: day === toLocalDate(end) ? minutesToTime(minutesSinceMidnight(end)) : minutesToTime(MINUTES_PER_DAY),
  }));
}

function allDaySlots(event: CalendarEvent, range: DateRange): CalendarEventSlot[] {
  const lastDay = addDaysToLocalDate(event.end > event.start ? event.end : addDaysToLocalDate(event.start, 1), -1);
  const from = event.start > range.start ? event.start : range.start;
  const to = lastDay < range.end ? lastDay : range.end;
  if (from > to) return [];
  return eachDay({ start: from, end: to }).map((day) => ({ event, day, startTime: null, endTime: null }));
}

/** Splits events into per-day slots within the range, in local time, multi-day events included. */
export function buildEventSlots(events: readonly CalendarEvent[], range: DateRange): CalendarEventSlot[] {
  return events
    .filter((event) => event.deletedAt === null)
    .flatMap((event) => (event.allDay ? allDaySlots(event, range) : timedSlots(event, range)))
    .sort((a, b) => a.day.localeCompare(b.day) || (a.startTime ?? '').localeCompare(b.startTime ?? ''));
}
