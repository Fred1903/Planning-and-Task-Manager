import { Button } from './button';
import { Icon } from './icon';
import styles from './period-navigator.module.css';

interface PeriodNavigatorProps {
  /** Small line above the title ("Vendredi · Aujourd’hui"). */
  eyebrow?: string;
  title: string;
  previousLabel: string;
  nextLabel: string;
  onPrevious: () => void;
  onNext: () => void;
  /** Shown when the current period is not displayed, to come back to it. */
  current?: { label: string; onClick: () => void };
}

/** Period title with previous / next buttons, shared by the day, week, month and year views. */
export function PeriodNavigator({ eyebrow, title, previousLabel, nextLabel, onPrevious, onNext, current }: PeriodNavigatorProps) {
  return (
    <div className={styles.navigator}>
      <div className={styles.heading}>
        {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
        <h1 className={styles.title}>{title}</h1>
      </div>
      <div className={styles.controls}>
        {current && (
          <Button variant="secondary" className={styles.current} onClick={current.onClick}>
            {current.label}
          </Button>
        )}
        <button type="button" className={styles.arrow} aria-label={previousLabel} onClick={onPrevious}>
          <Icon name="chevronLeft" />
        </button>
        <button type="button" className={styles.arrow} aria-label={nextLabel} onClick={onNext}>
          <Icon name="chevronRight" />
        </button>
      </div>
    </div>
  );
}
