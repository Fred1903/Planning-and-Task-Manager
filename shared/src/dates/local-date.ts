import { addDays, format, isValid, parse } from 'date-fns';

const LOCAL_DATE_FORMAT = 'yyyy-MM-dd';
const LOCAL_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Local calendar day (YYYY-MM-DD) of the given instant, in the device's time zone. */
export function toLocalDate(date: Date): string {
  return format(date, LOCAL_DATE_FORMAT);
}

export function parseLocalDate(localDate: string): Date {
  return parse(localDate, LOCAL_DATE_FORMAT, new Date());
}

export function isValidLocalDate(value: string): boolean {
  return LOCAL_DATE_PATTERN.test(value) && isValid(parseLocalDate(value));
}

export function addDaysToLocalDate(localDate: string, days: number): string {
  return toLocalDate(addDays(parseLocalDate(localDate), days));
}
