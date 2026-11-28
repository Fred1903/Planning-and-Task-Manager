import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { buildEventSlots, type CalendarEventSlot, type DateRange } from '@todoapp/shared';
import { calendarEventRepository } from '../db/calendar-event-repository';

/** Imported calendar events of each day of the range, split per day in local time. */
export function useCalendarEventSlots(range: DateRange): ReadonlyMap<string, CalendarEventSlot[]> {
  const events = useLiveQuery(() => calendarEventRepository.getAll(), []);
  return useMemo(() => {
    const byDay = new Map<string, CalendarEventSlot[]>();
    for (const slot of buildEventSlots(events ?? [], range)) {
      byDay.set(slot.day, [...(byDay.get(slot.day) ?? []), slot]);
    }
    return byDay;
  }, [events, range.start, range.end]);
}
