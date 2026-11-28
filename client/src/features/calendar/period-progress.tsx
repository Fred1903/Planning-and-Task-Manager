import { getDayProgress, type Todo } from '@todoapp/shared';
import { ProgressBar } from '../../components/progress-bar';
import styles from './period-progress.module.css';

interface PeriodProgressProps {
  todos: readonly Todo[];
  describe: (done: number, total: number) => string;
  emptyText: string;
  label: string;
}

/** Done / total of a week or month, with a progress bar. */
export function PeriodProgress({ todos, describe, emptyText, label }: PeriodProgressProps) {
  const progress = getDayProgress(todos);

  return (
    <div className={styles.card}>
      <div className={styles.text}>
        <span className={styles.percent}>{progress.percent} %</span>
        <span className={styles.count}>
          {progress.total === 0 ? emptyText : describe(progress.done, progress.total)}
        </span>
      </div>
      <ProgressBar percent={progress.percent} label={label} />
    </div>
  );
}
