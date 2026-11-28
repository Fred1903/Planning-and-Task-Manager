import { describe, expect, it } from 'vitest';
import { parseCalendar } from './ical-parser';

const ICS = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Google Inc//Google Calendar 70.9054//EN
BEGIN:VTIMEZONE
TZID:Europe/Brussels
BEGIN:STANDARD
DTSTART:19701025T030000
TZOFFSETFROM:+0200
TZOFFSETTO:+0100
RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU
END:STANDARD
BEGIN:DAYLIGHT
DTSTART:19700329T020000
TZOFFSETFROM:+0100
TZOFFSETTO:+0200
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU
END:DAYLIGHT
END:VTIMEZONE
BEGIN:VEVENT
UID:meeting@google.com
SUMMARY:Réunion d'équipe
DTSTART;TZID=Europe/Brussels:20260310T093000
DTEND;TZID=Europe/Brussels:20260310T110000
END:VEVENT
BEGIN:VEVENT
UID:weekly@google.com
SUMMARY:Cours du soir
DTSTART;TZID=Europe/Brussels:20260302T180000
DTEND;TZID=Europe/Brussels:20260302T200000
RRULE:FREQ=WEEKLY;COUNT=4
EXDATE;TZID=Europe/Brussels:20260309T180000
END:VEVENT
BEGIN:VEVENT
UID:weekly@google.com
RECURRENCE-ID;TZID=Europe/Brussels:20260316T180000
SUMMARY:Cours du soir (salle B)
DTSTART;TZID=Europe/Brussels:20260316T190000
DTEND;TZID=Europe/Brussels:20260316T210000
END:VEVENT
BEGIN:VEVENT
UID:holiday@google.com
SUMMARY:Vacances
DTSTART;VALUE=DATE:20260313
DTEND;VALUE=DATE:20260316
END:VEVENT
BEGIN:VEVENT
UID:cancelled@google.com
SUMMARY:Annulé
STATUS:CANCELLED
DTSTART:20260311T080000Z
DTEND:20260311T090000Z
END:VEVENT
BEGIN:VEVENT
UID:old@google.com
SUMMARY:Il y a longtemps
DTSTART:20200101T080000Z
DTEND:20200101T090000Z
END:VEVENT
END:VCALENDAR`;

const events = parseCalendar(ICS, new Date('2026-03-01T00:00:00Z'), new Date('2026-04-30T00:00:00Z'));
const byTitle = (title: string) => events.filter((event) => event.title === title);

describe('parseCalendar', () => {
  it('converts timed events to instants using the feed time zone', () => {
    expect(byTitle('Réunion d\'équipe')).toEqual([
      {
        id: 'gcal:meeting@google.com:2026-03-10T08:30:00.000Z',
        title: 'Réunion d\'équipe',
        allDay: false,
        start: '2026-03-10T08:30:00.000Z',
        end: '2026-03-10T10:00:00.000Z',
      },
    ]);
  });

  it('expands recurring events, skipping excluded dates and applying modified occurrences', () => {
    const course = events.filter((event) => event.id.startsWith('gcal:weekly@google.com'));
    expect(course.map((event) => [event.title, event.start])).toEqual([
      ['Cours du soir', '2026-03-02T17:00:00.000Z'],
      ['Cours du soir (salle B)', '2026-03-16T18:00:00.000Z'],
      ['Cours du soir', '2026-03-23T17:00:00.000Z'],
    ]);
    expect(new Set(course.map((event) => event.id)).size).toBe(3);
  });

  it('keeps all-day events as dates with an exclusive end', () => {
    expect(byTitle('Vacances')).toEqual([
      { id: 'gcal:holiday@google.com:2026-03-13', title: 'Vacances', allDay: true, start: '2026-03-13', end: '2026-03-16' },
    ]);
  });

  it('skips cancelled events and events outside the window', () => {
    expect(byTitle('Annulé')).toEqual([]);
    expect(byTitle('Il y a longtemps')).toEqual([]);
  });

  it('gives stable ids, so re-importing updates instead of duplicating', () => {
    const again = parseCalendar(ICS, new Date('2026-03-01T00:00:00Z'), new Date('2026-04-30T00:00:00Z'));
    expect(again.map((event) => event.id)).toEqual(events.map((event) => event.id));
  });
});
