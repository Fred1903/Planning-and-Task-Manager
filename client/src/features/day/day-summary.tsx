import {
  getDayProgress,
  getNextTimedTodo,
  getSlotMinutes,
  minutesToTime,
  sumTime,
  timeToMinutes,
  type Category,
  type Todo,
} from '@todoapp/shared';
import { CategoryBadge } from '../../components/category-badge';
import { ProgressBar } from '../../components/progress-bar';
import { fr } from '../../i18n/fr';
import { formatDuration } from '../../i18n/format';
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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.stat}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

/** Headline card of the day (share done, counts, time done vs planned) and the next timed to-do. */
export function DaySummary({ dayTodos, nowMinutes, categories }: DaySummaryProps) {
  const progress = getDayProgress(dayTodos);
  const time = sumTime(dayTodos);
  const next = nowMinutes === null ? null : getNextTimedTodo(dayTodos, nowMinutes);
  const isAllDone = progress.total > 0 && progress.done === progress.total;

  return (
    <section className={styles.summary}>
      <div className={styles.hero}>
        {progress.total === 0 ? (
          <span className={styles.empty}>{fr.day.nothingPlanned}</span>
        ) : (
          <>
            <div className={styles.headline}>
              <span className={styles.percent}>{progress.percent} %</span>
              <span className={styles.percentLabel}>{fr.day.accomplished}</span>
            </div>
            <ProgressBar percent={progress.percent} label={fr.day.progressLabel} />
            <dl className={styles.stats}>
              <Stat label={fr.day.doneLabel} value={String(progress.done)} />
              <Stat label={fr.day.remainingLabel} value={String(progress.total - progress.done)} />
              {time.plannedMinutes > 0 && (
                <Stat
                  label={fr.day.timeLabel}
                  value={fr.day.timeOf(formatDuration(time.realizedMinutes), formatDuration(time.plannedMinutes))}
                />
              )}
            </dl>
            {isAllDone && nowMinutes !== null && <span className={styles.allDone}>{fr.day.allDone}</span>}
          </>
        )}
      </div>
      {next && nowMinutes !== null && <NextUp todo={next} nowMinutes={nowMinutes} categories={categories} />}
    </section>
  );
}
