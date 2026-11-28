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

/** "lun. 10 mars" */
export function formatShortDate(localDate: string): string {
  return shortDateFormat.format(parseLocalDate(localDate));
}

/** "Lundi 10 mars" */
export function formatLongDate(localDate: string): string {
  const text = longDateFormat.format(parseLocalDate(localDate));
  return text.charAt(0).toUpperCase() + text.slice(1);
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
