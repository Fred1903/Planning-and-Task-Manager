import {
  getSlotMinutes,
  minutesToTime,
  timeToMinutes,
  withFreeGaps,
  type AgendaEntry,
  type CalendarEventSlot,
  type Category,
  type TodoInstance,
} from '@todoapp/shared';
import { FREE_GAP_MIN_MINUTES } from '../../config/constants';
import { usePrayerActions, type PrayerEntry } from '../../hooks/use-prayers';
import { fr } from '../../i18n/fr';
import { formatDuration } from '../../i18n/format';
import { eventColorStyle } from '../calendar/event-color';
import { TodoItem } from '../todos/todo-item';
import styles from './day-agenda.module.css';

type AgendaItem =
  | { kind: 'todo'; todo: TodoInstance }
  | { kind: 'event'; slot: CalendarEventSlot }
  | { kind: 'prayer'; prayer: PrayerEntry };

interface DayAgendaProps {
  dayTodos: readonly TodoInstance[];
  categories: readonly Category[];
  today: string;
  /** Current minute when the day shown is today, otherwise null. */
  nowMinutes: number | null;
  prayers: readonly PrayerEntry[];
  events: readonly CalendarEventSlot[];
}

function toEntries({ dayTodos, prayers, events }: Pick<DayAgendaProps, 'dayTodos' | 'prayers' | 'events'>): AgendaEntry<AgendaItem>[] {
  const entries: AgendaEntry<AgendaItem>[] = [];
  for (const todo of dayTodos) {
    if (todo.scheduledStart === null) continue;
    const start = timeToMinutes(todo.scheduledStart);
    entries.push({ start, end: start + getSlotMinutes(todo), item: { kind: 'todo', todo } });
  }
  for (const slot of events) {
    if (slot.startTime === null || slot.endTime === null) continue;
    entries.push({ start: timeToMinutes(slot.startTime), end: timeToMinutes(slot.endTime), item: { kind: 'event', slot } });
  }
  // Prayers never block time: a zero-length entry does not hide the free time around it.
  for (const prayer of prayers) {
    const start = timeToMinutes(prayer.time);
    entries.push({ start, end: start, item: { kind: 'prayer', prayer } });
  }
  return entries;
}

function PrayerRow({ prayer }: { prayer: PrayerEntry }) {
  const { setPrayerDone } = usePrayerActions();
  const name = fr.prayers.names[prayer.prayer];
  return (
    <button
      type="button"
      className={styles.prayer}
      aria-pressed={prayer.done}
      aria-label={prayer.done ? fr.prayers.markOpen(name, prayer.time) : fr.prayers.markDone(name, prayer.time)}
      onClick={() => void setPrayerDone(prayer.date, prayer.prayer, !prayer.done)}
    >
      <span aria-hidden>{prayer.done ? '✓' : '☾'}</span>
      {name}
    </button>
  );
}

/** The day as a list: each timed item under its start time, with the free time in between. */
export function DayAgenda({ dayTodos, categories, today, nowMinutes, prayers, events }: DayAgendaProps) {
  const rows = withFreeGaps(toEntries({ dayTodos, prayers, events }), FREE_GAP_MIN_MINUTES);
  if (!rows.some((row) => row.kind === 'entry' && row.entry.item.kind !== 'prayer')) {
    return <p className={styles.empty}>{fr.day.timelineHint}</p>;
  }

  return (
    <ol className={styles.list}>
      {rows.map((row, index) => {
        if (row.kind === 'gap') {
          return (
            <li key={`gap-${index}`} className={styles.gap}>
              {fr.day.freeTime(formatDuration(row.minutes))}
            </li>
          );
        }
        const { start, end, item } = row.entry;
        const isNow = nowMinutes !== null && start <= nowMinutes && nowMinutes < end;
        return (
          <li key={entryKey(item)} className={styles.row} data-kind={item.kind} data-now={isNow}>
            <span className={styles.time}>
              <b>{minutesToTime(start)}</b>
              {end > start && <span>{minutesToTime(end)}</span>}
            </span>
            {item.kind === 'todo' && <TodoItem instance={item.todo} categories={categories} today={today} inDayView hideTime />}
            {item.kind === 'event' && (
              <div className={styles.event} style={eventColorStyle(item.slot.event)}>
                <span className={styles.eventTitle}>{item.slot.event.title}</span>
                <span className={styles.eventSource}>{item.slot.event.calendarName ?? fr.google.title}</span>
              </div>
            )}
            {item.kind === 'prayer' && <PrayerRow prayer={item.prayer} />}
          </li>
        );
      })}
    </ol>
  );
}

function entryKey(item: AgendaItem): string {
  if (item.kind === 'todo') return item.todo.key;
  if (item.kind === 'event') return `event-${item.slot.event.id}`;
  return `prayer-${item.prayer.prayer}`;
}
