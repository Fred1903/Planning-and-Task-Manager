import { addMonths, endOfISOWeek, endOfMonth, endOfYear, startOfISOWeek, startOfMonth, startOfYear } from 'date-fns';
import { addDaysToLocalDate, parseLocalDate, toLocalDate } from '../dates/local-date';

/** Inclusive range of local dates (YYYY-MM-DD). */
export interface DateRange {
  start: string;
  end: string;
}

/** Monday to Sunday of the week containing the date. */
export function weekRange(date: string): DateRange {
  const day = parseLocalDate(date);
  return { start: toLocalDate(startOfISOWeek(day)), end: toLocalDate(endOfISOWeek(day)) };
}

export function monthRange(date: string): DateRange {
  const day = parseLocalDate(date);
  return { start: toLocalDate(startOfMonth(day)), end: toLocalDate(endOfMonth(day)) };
}

/** Full weeks (Monday to Sunday) covering the month: the days shown in a month grid. */
export function monthGridRange(date: string): DateRange {
  const month = monthRange(date);
  return { start: weekRange(month.start).start, end: weekRange(month.end).end };
}

export function yearRange(date: string): DateRange {
  const day = parseLocalDate(date);
  return { start: toLocalDate(startOfYear(day)), end: toLocalDate(endOfYear(day)) };
}

export function eachDay(range: DateRange): string[] {
  const days: string[] = [];
  for (let day = range.start; day <= range.end; day = addDaysToLocalDate(day, 1)) {
    days.push(day);
  }
  return days;
}

export function addMonthsToLocalDate(date: string, months: number): string {
  return toLocalDate(addMonths(parseLocalDate(date), months));
}
