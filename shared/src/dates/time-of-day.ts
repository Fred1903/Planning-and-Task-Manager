import { MINUTES_PER_DAY, MINUTES_PER_HOUR } from '../config/constants';

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** "HH:mm" (00:00–23:59). */
export function isValidTime(value: string): boolean {
  return TIME_PATTERN.test(value);
}

/** "09:30" → 570. Expects a valid time. */
export function timeToMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * MINUTES_PER_HOUR + minutes;
}

/** 570 → "09:30". 1440 (end of day) → "24:00". */
export function minutesToTime(totalMinutes: number): string {
  const clamped = Math.min(Math.max(totalMinutes, 0), MINUTES_PER_DAY);
  const hours = Math.floor(clamped / MINUTES_PER_HOUR);
  const minutes = clamped % MINUTES_PER_HOUR;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function minutesSinceMidnight(date: Date): number {
  return date.getHours() * MINUTES_PER_HOUR + date.getMinutes();
}
