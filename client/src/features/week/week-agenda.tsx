import type { Category, TodoInstance } from '@todoapp/shared';
import { fr } from '../../i18n/fr';
import { formatLongDate } from '../../i18n/format';
import { AgendaItem } from '../calendar/agenda-item';
import { useCalendarDroppable } from '../calendar/dnd/use-calendar-dnd';
import { WeekDayHeader } from './week-day-header';
import styles from './week-agenda.module.css';

export interface WeekCalendarProps {
  days: readonly { day: string; todos: readonly TodoInstance[] }[];
  categories: readonly Category[];
  today: string;
  onSelect: (instanceKey: string) => void;
  onOpenDay: (day: string) => void;
}

type AgendaDayProps = Omit<WeekCalendarProps, 'days'> & { day: string; todos: readonly TodoInstance[] };

/** One day card. Dropping a to-do here (long press on mobile) moves it to that day, keeping its time. */
function AgendaDay({ day, todos, categories, today, onSelect, onOpenDay }: AgendaDayProps) {
  const { ref, isOver } = useCalendarDroppable(`agenda:${day}`, { kind: 'day', day, keepTime: true });

  return (
    <section ref={ref} className={styles.day} data-today={day === today} data-over={isOver}>
      <WeekDayHeader label={formatLongDate(day)} todos={todos} isToday={day === today} onOpen={() => onOpenDay(day)} />
      {todos.length === 0 ? (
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
