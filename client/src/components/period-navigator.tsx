import { Button } from './button';
import styles from './period-navigator.module.css';

interface PeriodNavigatorProps {
  title: string;
  previousLabel: string;
  nextLabel: string;
  onPrevious: () => void;
  onNext: () => void;
  /** Shown when the current period is not displayed, to come back to it. */
  current?: { label: string; onClick: () => void };
}

/** "‹ Title ›" header shared by the day, week, month and year views. */
export function PeriodNavigator({ title, previousLabel, nextLabel, onPrevious, onNext, current }: PeriodNavigatorProps) {
  return (
    <div className={styles.navigator}>
      <Button variant="ghost" className={styles.arrow} aria-label={previousLabel} onClick={onPrevious}>
        ‹
      </Button>
      <h1 className={styles.title}>{title}</h1>
      <Button variant="ghost" className={styles.arrow} aria-label={nextLabel} onClick={onNext}>
        ›
      </Button>
      {current && (
        <Button variant="secondary" className={styles.current} onClick={current.onClick}>
          {current.label}
        </Button>
      )}
    </div>
  );
}
