import { getDayProgress, type TodoInstance } from '@todoapp/shared';
import { fr } from '../../i18n/fr';
import styles from './week-day-header.module.css';

interface WeekDayHeaderProps {
  label: string;
  todos: readonly TodoInstance[];
  isToday: boolean;
  onOpen: () => void;
}

/** Clickable day title with its done/total count; opens the day view. */
export function WeekDayHeader({ label, todos, isToday, onOpen }: WeekDayHeaderProps) {
  const progress = getDayProgress(todos);

  return (
    <button
      type="button"
      className={styles.header}
      data-today={isToday}
      aria-label={fr.calendar.week.openDay(label)}
      onClick={onOpen}
    >
      <span className={styles.label}>{label}</span>
      {progress.total > 0 && (
        <span className={styles.count} data-complete={progress.done === progress.total}>
          {fr.calendar.completion(progress.done, progress.total)}
        </span>
      )}
    </button>
  );
}
