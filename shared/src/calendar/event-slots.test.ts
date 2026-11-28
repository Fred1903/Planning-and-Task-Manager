import { describe, expect, it } from 'vitest';
import { assignLanes } from '../day/timeline-layout';
import type { CalendarEvent } from '../types/calendar-event';
import { buildEventSlots } from './event-slots';

const STAMP = '2026-03-01T00:00:00.000Z';
/** ISO instant of a local date and time, so tests do not depend on the machine's time zone. */
const local = (date: string, time: string) => new Date(`${date}T${time}:00`).toISOString();

function event(id: string, overrides: Partial<CalendarEvent>): CalendarEvent {
  return { id, title: id, allDay: false, start: '', end: '', createdAt: STAMP, updatedAt: STAMP, deletedAt: null, ...overrides };
}

const WEEK = { start: '2026-03-09', end: '2026-03-15' };
const slotsOf = (events: CalendarEvent[]) =>
  buildEventSlots(events, WEEK).map((slot) => [slot.event.id, slot.day, slot.startTime, slot.endTime]);

describe('buildEventSlots', () => {
  it('places timed events on their local day and time', () => {
    expect(slotsOf([event('meeting', { start: local('2026-03-10', '09:30'), end: local('2026-03-10', '11:00') })])).toEqual([
      ['meeting', '2026-03-10', '09:30', '11:00'],
    ]);
  });

  it('splits events spanning midnight, and an end at midnight stays on the first day', () => {
    expect(slotsOf([event('night', { start: local('2026-03-10', '22:00'), end: local('2026-03-11', '02:00') })])).toEqual([
      ['night', '2026-03-10', '22:00', '24:00'],
      ['night', '2026-03-11', '00:00', '02:00'],
    ]);
    expect(slotsOf([event('late', { start: local('2026-03-12', '23:00'), end: local('2026-03-13', '00:00') })])).toEqual([
      ['late', '2026-03-12', '23:00', '24:00'],
    ]);
  });

  it('spreads all-day events over their days (end exclusive) and clips to the range', () => {
    expect(slotsOf([event('trip', { allDay: true, start: '2026-03-14', end: '2026-03-18' })])).toEqual([
      ['trip', '2026-03-14', null, null],
      ['trip', '2026-03-15', null, null],
    ]);
  });

  it('ignores deleted events and events outside the range', () => {
    expect(
      slotsOf([
        event('gone', { start: local('2026-03-10', '09:00'), end: local('2026-03-10', '10:00'), deletedAt: STAMP }),
        event('later', { start: local('2026-03-20', '09:00'), end: local('2026-03-20', '10:00') }),
      ]),
    ).toEqual([]);
  });
});

describe('assignLanes', () => {
  it('lays out any items with start and end minutes', () => {
    const items = assignLanes([
      { id: 'a', startMinutes: 540, endMinutes: 600, lane: 0, laneCount: 1 },
      { id: 'b', startMinutes: 570, endMinutes: 630, lane: 0, laneCount: 1 },
    ]);
    expect(items.map((item) => [item.id, item.lane, item.laneCount])).toEqual([
      ['a', 0, 2],
      ['b', 1, 2],
    ]);
  });
});
