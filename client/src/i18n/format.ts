import { parseLocalDate } from '@todoapp/shared';
import { DATE_LOCALE } from '../config/constants';

const MINUTES_PER_HOUR = 60;

const shortDateFormat = new Intl.DateTimeFormat(DATE_LOCALE, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const longDateFormat = new Intl.DateTimeFormat(DATE_LOCALE, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

/** 2024-01-01 is a Monday: ISO weekday n is that date + (n - 1) days. */
const REFERENCE_MONDAY = new Date(2024, 0, 1);
const weekdayFormats = {
  short: new Intl.DateTimeFormat(DATE_LOCALE, { weekday: 'short' }),
  long: new Intl.DateTimeFormat(DATE_LOCALE, { weekday: 'long' }),
};

/** 1 → "lun." (short) or "lundi" (long). */
export function weekdayName(isoWeekday: number, width: keyof typeof weekdayFormats): string {
  const date = new Date(REFERENCE_MONDAY);
  date.setDate(REFERENCE_MONDAY.getDate() + isoWeekday - 1);
  return weekdayFormats[width].format(date);
}

/** "lun. 10 mars" */
export function formatShortDate(localDate: string): string {
  return shortDateFormat.format(parseLocalDate(localDate));
}

const dayMonthFormat = new Intl.DateTimeFormat(DATE_LOCALE, { day: 'numeric', month: 'short' });
const yearFormat = new Intl.DateTimeFormat(DATE_LOCALE, { year: 'numeric' });
const monthYearFormat = new Intl.DateTimeFormat(DATE_LOCALE, { month: 'long', year: 'numeric' });
const monthFormat = new Intl.DateTimeFormat(DATE_LOCALE, { month: 'long' });
const dayHeaderFormat = new Intl.DateTimeFormat(DATE_LOCALE, { weekday: 'short', day: 'numeric' });

const dateTimeFormat = new Intl.DateTimeFormat(DATE_LOCALE, { dateStyle: 'short', timeStyle: 'short' });

/** ISO instant → "28/11/2026 14:32" */
export function formatDateTime(isoInstant: string): string {
  return dateTimeFormat.format(new Date(isoInstant));
}

const capitalize =(text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "23 – 29 nov. 2026", or "30 nov. – 6 déc. 2026" across months. */
export function formatWeekTitle(range: { start: string; end: string }): string {
  const start = parseLocalDate(range.start);
  const end = parseLocalDate(range.end);
  const startLabel = start.getMonth() === end.getMonth() ? String(start.getDate()) : dayMonthFormat.format(start);
  return `${startLabel} – ${dayMonthFormat.format(end)} ${yearFormat.format(end)}`;
}

/** "Novembre 2026" */
export function formatMonthTitle(localDate: string): string {
  return capitalize(monthYearFormat.format(parseLocalDate(localDate)));
}

const monthShortFormat = new Intl.DateTimeFormat(DATE_LOCALE, { month: 'short' });

/** "nov." */
export function formatMonthShort(localDate: string): string {
  return monthShortFormat.format(parseLocalDate(localDate));
}

/** "Novembre" */
export function formatMonthName(localDate: string): string {
  return capitalize(monthFormat.format(parseLocalDate(localDate)));
}

/** "2026" */
export function formatYear(localDate: string): string {
  return yearFormat.format(parseLocalDate(localDate));
}

/** "lun. 23" */
export function formatDayHeader(localDate: string): string {
  return dayHeaderFormat.format(parseLocalDate(localDate));
}

const dayMonthLongFormat = new Intl.DateTimeFormat(DATE_LOCALE, { day: 'numeric', month: 'long' });

/** "23 nov." */
export function formatDayMonthShort(localDate: string): string {
  return dayMonthFormat.format(parseLocalDate(localDate));
}

/** "10 mars" */
export function formatDayMonth(localDate: string): string {
  return dayMonthLongFormat.format(parseLocalDate(localDate));
}

/** "Lundi" */
export function formatWeekday(localDate: string): string {
  return capitalize(weekdayFormats.long.format(parseLocalDate(localDate)));
}

/** "Lundi 10 mars" */
export function formatLongDate(localDate: string): string {
  return capitalize(longDateFormat.format(parseLocalDate(localDate)));
}

/** 45 → "45 min", 90 → "1 h 30", 120 → "2 h" */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  const rest = minutes % MINUTES_PER_HOUR;
  if (hours === 0) {
    return `${rest} min`;
  }
  return rest === 0 ? `${hours} h` : `${hours} h ${String(rest).padStart(2, '0')}`;
}
