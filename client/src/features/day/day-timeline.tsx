import type { Category, TodoInstance } from '@todoapp/shared';
import { fr } from '../../i18n/fr';
import { TimeGrid } from '../calendar/time-grid';
import styles from './day-timeline.module.css';

interface DayTimelineProps {
  day: string;
  dayTodos: readonly TodoInstance[];
  categories: readonly Category[];
  today: string;
  nowMinutes: number;
  onSelect: (instanceKey: string) => void;
}

export function DayTimeline({ day, dayTodos, categories, today, nowMinutes, onSelect }: DayTimelineProps) {
  const hasTimedTodos = dayTodos.some((todo) => todo.scheduledStart !== null);

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{fr.day.timelineTitle}</h2>
      {!hasTimedTodos && <p className={styles.hint}>{fr.day.timelineHint}</p>}
      <TimeGrid
        columns={[{ day, todos: dayTodos }]}
        categories={categories}
        today={today}
        nowMinutes={nowMinutes}
        onSelect={onSelect}
      />
    </section>
  );
}
