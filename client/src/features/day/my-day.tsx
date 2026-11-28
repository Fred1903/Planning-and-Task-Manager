import { useState } from 'react';
import type { CalendarEventSlot, Category, TodoInstance } from '@todoapp/shared';
import { SegmentedControl } from '../../components/segmented-control';
import type { PrayerEntry } from '../../hooks/use-prayers';
import { fr } from '../../i18n/fr';
import { EventChips } from '../calendar/event-chips';
import { DayAgenda } from './day-agenda';
import { DayChecklist } from './day-checklist';
import styles from './my-day.module.css';

const VIEWS = ['timeline', 'priority'] as const;
type DayView = (typeof VIEWS)[number];

interface MyDayProps {
  dayTodos: readonly TodoInstance[];
  categories: readonly Category[];
  today: string;
  /** Current minute when the day shown is today, otherwise null. */
  nowMinutes: number | null;
  prayers: readonly PrayerEntry[];
  events: readonly CalendarEventSlot[];
}

/** The day's to-dos, either in time order with the free time between them, or grouped by priority. */
export function MyDay({ dayTodos, categories, today, nowMinutes, prayers, events }: MyDayProps) {
  const [view, setView] = useState<DayView>('timeline');
  const untimed = dayTodos.filter((todo) => todo.scheduledStart === null);

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>{fr.day.myDayTitle}</h2>
        <SegmentedControl label={fr.day.viewLabel} options={VIEWS} labels={fr.day.viewLabels} value={view} onChange={setView} />
      </div>
      <EventChips slots={events.filter((slot) => slot.startTime === null)} />
      {view === 'timeline' ? (
        <>
          <DayAgenda dayTodos={dayTodos} categories={categories} today={today} nowMinutes={nowMinutes} prayers={prayers} events={events} />
          {untimed.length > 0 && (
            <>
              <h3 className={styles.subtitle}>{fr.day.untimedTitle}</h3>
              <DayChecklist dayTodos={untimed} categories={categories} today={today} />
            </>
          )}
        </>
      ) : (
        <DayChecklist dayTodos={dayTodos} categories={categories} today={today} />
      )}
    </section>
  );
}
