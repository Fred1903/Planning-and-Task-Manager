import type { CalendarEventSlot, Category, TodoInstance } from '@todoapp/shared';
import type { PrayerEntry } from '../../hooks/use-prayers';
import { fr } from '../../i18n/fr';
import { EventChips } from '../calendar/event-chips';
import { TimeGrid } from '../calendar/time-grid';
import styles from './day-timeline.module.css';

interface DayTimelineProps {
  day: string;
  dayTodos: readonly TodoInstance[];
  categories: readonly Category[];
  today: string;
  nowMinutes: number;
  prayers: ReadonlyMap<string, PrayerEntry[]>;
  events: ReadonlyMap<string, CalendarEventSlot[]>;
  onSelect: (instanceKey: string) => void;
}

export function DayTimeline({ day, dayTodos, categories, today, nowMinutes, prayers, events, onSelect }: DayTimelineProps) {
  const allDay = (events.get(day) ?? []).filter((slot) => slot.startTime === null);
  const hasTimedTodos = dayTodos.some((todo) => todo.scheduledStart !== null);

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{fr.day.timelineTitle}</h2>
      {!hasTimedTodos && <p className={styles.hint}>{fr.day.timelineHint}</p>}
      <EventChips slots={allDay} />
      <TimeGrid
        columns={[{ day, todos: dayTodos }]}
        categories={categories}
        today={today}
        nowMinutes={nowMinutes}
        prayers={prayers}
        events={events}
        onSelect={onSelect}
      />
    </section>
  );
}
