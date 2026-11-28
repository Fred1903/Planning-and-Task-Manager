import type { CalendarEventSlot, Category, TodoInstance } from '@todoapp/shared';
import type { PrayerEntry } from '../../hooks/use-prayers';
import { fr } from '../../i18n/fr';
import { formatLongDate } from '../../i18n/format';
import { AgendaItem } from '../calendar/agenda-item';
import { EventChips } from '../calendar/event-chips';
import { useCalendarDroppable } from '../calendar/dnd/use-calendar-dnd';
import { PrayerDayChips } from '../prayers/prayer-day-chips';
import { WeekDayHeader } from './week-day-header';
import styles from './week-agenda.module.css';

export interface WeekCalendarProps {
  days: readonly { day: string; todos: readonly TodoInstance[] }[];
  categories: readonly Category[];
  today: string;
  onSelect: (instanceKey: string) => void;
  onOpenDay: (day: string) => void;
  prayers: ReadonlyMap<string, PrayerEntry[]>;
  events: ReadonlyMap<string, CalendarEventSlot[]>;
}

type AgendaDayProps = Omit<WeekCalendarProps, 'days'> & { day: string; todos: readonly TodoInstance[] };

/** One day card. Dropping a to-do here (long press on mobile) moves it to that day, keeping its time. */
function AgendaDay({ day, todos, categories, today, onSelect, onOpenDay, prayers, events }: AgendaDayProps) {
  const dayPrayers = prayers.get(day) ?? [];
  const { ref, isOver } = useCalendarDroppable(`agenda:${day}`, { kind: 'day', day, keepTime: true });

  return (
    <section ref={ref} className={styles.day} data-today={day === today} data-over={isOver}>
      <WeekDayHeader label={formatLongDate(day)} todos={todos} isToday={day === today} onOpen={() => onOpenDay(day)} />
      {dayPrayers.length > 0 && <PrayerDayChips entries={dayPrayers} />}
      <EventChips slots={events.get(day) ?? []} />
      {todos.length === 0 && !events.has(day) ? (
        <p className={styles.empty}>{fr.calendar.week.emptyDay}</p>
      ) : (
        <ul className={styles.list}>
          {todos.map((instance) => (
            <li key={instance.key}>
              <AgendaItem instance={instance} categories={categories} onSelect={onSelect} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Mobile week: one card per day listing its to-dos in time order. */
export function WeekAgenda({ days, ...props }: WeekCalendarProps) {
  return (
    <div className={styles.agenda}>
      {days.map(({ day, todos }) => (
        <AgendaDay key={day} day={day} todos={todos} {...props} />
      ))}
    </div>
  );
}
