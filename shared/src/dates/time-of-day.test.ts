import { describe, expect, it } from 'vitest';
import { isValidTime, minutesToTime, timeToMinutes } from './time-of-day';

describe('time of day', () => {
  it('validates HH:mm times', () => {
    for (const valid of ['00:00', '09:30', '23:59']) expect(isValidTime(valid)).toBe(true);
    for (const invalid of ['24:00', '9:30', '12:60', '12h30', '']) expect(isValidTime(invalid)).toBe(false);
  });

  it('converts between times and minutes', () => {
    expect(timeToMinutes('09:30')).toBe(570);
    expect(minutesToTime(570)).toBe('09:30');
    expect(minutesToTime(1440)).toBe('24:00');
    expect(minutesToTime(-10)).toBe('00:00');
  });
});
