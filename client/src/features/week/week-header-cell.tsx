import type { CalendarEventSlot, Category, TodoInstance } from '@todoapp/shared';
import { formatDayHeader } from '../../i18n/format';
import { AgendaItem } from '../calendar/agenda-item';
import { EventChips } from '../calendar/event-chips';
import { useCalendarDroppable } from '../calendar/dnd/use-calendar-dnd';
import { WeekDayHeader } from './week-day-header';
import styles from './week-grid.module.css';

interface WeekHeaderCellProps {
  day: string;
  todos: readonly TodoInstance[];
  allDayEvents: readonly CalendarEventSlot[];
  categories: readonly Category[];
  today: string;
  onSelect: (instanceKey: string) => void;
  onOpenDay: (day: string) => void;
}

/** Day header of the desktop week with its untimed to-dos. Dropping here plans the to-do without a time. */
export function WeekHeaderCell({ day, todos, allDayEvents, categories, today, onSelect, onOpenDay }: WeekHeaderCellProps) {
  const { ref, isOver } = useCalendarDroppable(`week-day:${day}`, { kind: 'day', day, keepTime: false });

  return (
    <div ref={ref} className={styles.headerCell} data-over={isOver}>
      <WeekDayHeader label={formatDayHeader(day)} todos={todos} isToday={day === today} onOpen={() => onOpenDay(day)} />
      <EventChips slots={allDayEvents} />
      <ul className={styles.untimed}>
        {todos
          .filter((instance) => instance.scheduledStart === null)
          .map((instance) => (
            <li key={instance.key}>
              <AgendaItem instance={instance} categories={categories} onSelect={onSelect} />
            </li>
          ))}
      </ul>
    </div>
  );
}
