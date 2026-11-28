import ICAL from 'ical.js';
import { CALENDAR_MAX_OCCURRENCES_PER_EVENT } from '../config/constants';

/** An imported event occurrence, before sync fields are added. */
export interface ImportedEvent {
  id: string;
  title: string;
  allDay: boolean;
  /** Timed: ISO instant. All-day: YYYY-MM-DD (end exclusive). */
  start: string;
  end: string;
}

type IcalTime = InstanceType<typeof ICAL.Time>;

const isCancelled = (component: InstanceType<typeof ICAL.Component>) =>
  String(component.getFirstPropertyValue('status') ?? '').toUpperCase() === 'CANCELLED';

function toValue(time: IcalTime): string {
  return time.isDate ? time.toString() : time.toJSDate().toISOString();
}

function toImported(uid: string, title: string, start: IcalTime, end: IcalTime | null, occurrenceKey: string): ImportedEvent {
  const endTime = end ?? (start.isDate ? start.clone() : start);
  if (end === null && start.isDate) endTime.day += 1;
  return { id: `gcal:${uid}:${occurrenceKey}`, title: title || '(sans titre)', allDay: start.isDate, start: toValue(start), end: toValue(endTime) };
}

/**
 * Reads an iCalendar feed (e.g. Google's secret iCal address) and returns the event occurrences
 * overlapping [windowStart, windowEnd]: recurring events are expanded, modified occurrences
 * applied, cancelled ones skipped. Time zones come from the feed's VTIMEZONE blocks.
 */
export function parseCalendar(icsText: string, windowStart: Date, windowEnd: Date): ImportedEvent[] {
  const calendar = new ICAL.Component(ICAL.parse(icsText));
  for (const timezone of calendar.getAllSubcomponents('vtimezone')) {
    ICAL.TimezoneService.register(timezone);
  }
  const components = calendar.getAllSubcomponents('vevent');
  const overrides = components.filter((component) => component.hasProperty('recurrence-id'));
  const masters = components.filter((component) => !component.hasProperty('recurrence-id'));
  const overlaps = (start: IcalTime, end: IcalTime | null) =>
    start.toJSDate() <= windowEnd && (end ?? start).toJSDate() >= windowStart;

  return masters.flatMap((component): ImportedEvent[] => {
    if (isCancelled(component)) return [];
    const event = new ICAL.Event(component);
    for (const override of overrides) {
      if (override.getFirstPropertyValue('uid') === event.uid) event.relateException(override);
    }
    if (!event.isRecurring()) {
      return overlaps(event.startDate, event.endDate)
        ? [toImported(event.uid, event.summary, event.startDate, event.endDate, toValue(event.startDate))]
        : [];
    }
    const occurrences: ImportedEvent[] = [];
    const iterator = event.iterator();
    for (let count = 0, next = iterator.next(); next && count < CALENDAR_MAX_OCCURRENCES_PER_EVENT; count += 1, next = iterator.next()) {
      if (next.toJSDate() > windowEnd) break;
      const details = event.getOccurrenceDetails(next);
      if (isCancelled(details.item.component) || !overlaps(details.startDate, details.endDate)) continue;
      occurrences.push(toImported(event.uid, details.item.summary, details.startDate, details.endDate, toValue(details.recurrenceId)));
    }
    return occurrences;
  });
}
