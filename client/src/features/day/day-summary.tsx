import {
  getDayProgress,
  getNextTimedTodo,
  getSlotMinutes,
  minutesToTime,
  timeToMinutes,
  type Category,
  type Todo,
} from '@todoapp/shared';
import { CategoryBadge } from '../../components/category-badge';
import { fr } from '../../i18n/fr';
import styles from './day-summary.module.css';

interface DaySummaryProps {
  dayTodos: readonly Todo[];
  /** Current minute of the day when the shown day is today, otherwise null. */
  nowMinutes: number | null;
  categories: readonly Category[];
}

function NextUp({ todo, nowMinutes, categories }: { todo: Todo; nowMinutes: number; categories: readonly Category[] }) {
  const start = timeToMinutes(todo.scheduledStart ?? '00:00');
  const end = start + getSlotMinutes(todo);
  return (
    <div className={styles.next}>
      <span className={styles.nextLabel}>{start <= nowMinutes ? fr.day.inProgress : fr.day.nextUp}</span>
      <span className={styles.nextTime}>{fr.day.timeRange(minutesToTime(start), minutesToTime(end))}</span>
      <span className={styles.nextTitle}>{todo.title}</span>
      <CategoryBadge categoryId={todo.categoryId} categories={categories} />
    </div>
  );
}

export function DaySummary({ dayTodos, nowMinutes, categories }: DaySummaryProps) {
  const progress = getDayProgress(dayTodos);
  const next = nowMinutes === null ? null : getNextTimedTodo(dayTodos, nowMinutes);
  const isAllDone = progress.total > 0 && progress.done === progress.total;

  return (
    <section className={styles.summary}>
      <div className={styles.progress}>
        <div className={styles.progressText}>
          <span className={styles.percent}>{progress.percent} %</span>
          <span className={styles.count}>
            {progress.total === 0 ? fr.day.nothingPlanned : fr.day.progress(progress.done, progress.total)}
          </span>
        </div>
        <div
          className={styles.bar}
          role="progressbar"
          aria-label={fr.day.progressLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.percent}
          style={{ '--percent': `${progress.percent}%` }}
        />
        {isAllDone && nowMinutes !== null && <span className={styles.allDone}>{fr.day.allDone}</span>}
      </div>
      {next && nowMinutes !== null && <NextUp todo={next} nowMinutes={nowMinutes} categories={categories} />}
    </section>
  );
}
