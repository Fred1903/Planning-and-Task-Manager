import {
  differenceInCalendarDays,
  differenceInCalendarMonths,
  getDate,
  getISODay,
  startOfISOWeek,
} from 'date-fns';
import { DAYS_PER_WEEK, RECURRENCE_MAX_INTERVAL } from '../config/constants';
import { addDaysToLocalDate, isValidLocalDate, parseLocalDate } from '../dates/local-date';
import type { IsoWeekday, RecurrenceRule } from '../types/recurrence';

/** Whether a series starting on `startDate` has an occurrence on `date`. */
export function occursOn(rule: RecurrenceRule, startDate: string, date: string): boolean {
  if (date < startDate || (rule.until !== null && date > rule.until)) {
    return false;
  }
  const start = parseLocalDate(startDate);
  const day = parseLocalDate(date);

  switch (rule.frequency) {
    case 'daily':
      return differenceInCalendarDays(day, start) % rule.interval === 0;
    case 'weekly': {
      const weekdays = rule.weekdays.length > 0 ? rule.weekdays : [getISODay(start)];
      const weeksApart =
        differenceInCalendarDays(startOfISOWeek(day), startOfISOWeek(start)) / DAYS_PER_WEEK;
      return weekdays.some((weekday) => weekday === getISODay(day)) && weeksApart % rule.interval === 0;
    }
    case 'monthly':
      return getDate(day) === getDate(start) && differenceInCalendarMonths(day, start) % rule.interval === 0;
  }
}

/** Occurrence dates of a series within [rangeStart, rangeEnd], in order. */
export function listOccurrenceDates(
  rule: RecurrenceRule,
  startDate: string,
  rangeStart: string,
  rangeEnd: string,
): string[] {
  const dates: string[] = [];
  const last = rule.until !== null && rule.until < rangeEnd ? rule.until : rangeEnd;
  for (let date = rangeStart > startDate ? rangeStart : startDate; date <= last; date = addDaysToLocalDate(date, 1)) {
    if (occursOn(rule, startDate, date)) {
      dates.push(date);
    }
  }
  return dates;
}

function isIsoWeekday(value: number): value is IsoWeekday {
  return Number.isInteger(value) && value >= 1 && value <= DAYS_PER_WEEK;
}

export function isValidRecurrenceRule(rule: RecurrenceRule, startDate: string): boolean {
  return (
    Number.isInteger(rule.interval) &&
    rule.interval >= 1 &&
    rule.interval <= RECURRENCE_MAX_INTERVAL &&
    rule.weekdays.every(isIsoWeekday) &&
    new Set(rule.weekdays).size === rule.weekdays.length &&
    (rule.frequency === 'weekly' || rule.weekdays.length === 0) &&
    (rule.until === null || (isValidLocalDate(rule.until) && rule.until >= startDate))
  );
}
