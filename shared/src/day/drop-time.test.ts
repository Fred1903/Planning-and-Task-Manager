import { describe, expect, it } from 'vitest';
import { snapDropStart } from './drop-time';

const grid = { startHour: 7, hourCount: 15, slotMinutes: 60, snapMinutes: 15 };

describe('snapDropStart', () => {
  it('converts the drop position to a time snapped to the quarter hour', () => {
    expect(snapDropStart({ ...grid, offsetRatio: 0 })).toBe('07:00');
    expect(snapDropStart({ ...grid, offsetRatio: 3 / 15 })).toBe('10:00');
    // 10:07 → 10:00, 10:08 → 10:15
    expect(snapDropStart({ ...grid, offsetRatio: (3 + 7 / 60) / 15 })).toBe('10:00');
    expect(snapDropStart({ ...grid, offsetRatio: (3 + 8 / 60) / 15 })).toBe('10:15');
  });

  it('keeps the slot within the day', () => {
    expect(snapDropStart({ ...grid, offsetRatio: -1 })).toBe('00:00');
    expect(snapDropStart({ startHour: 0, hourCount: 24, slotMinutes: 90, snapMinutes: 15, offsetRatio: 0.99 })).toBe('22:30');
  });
});
