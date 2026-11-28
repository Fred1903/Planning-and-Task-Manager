import { addDaysToLocalDate } from '@todoapp/shared';
import { Button } from '../../components/button';
import { fr } from '../../i18n/fr';
import { formatLongDate } from '../../i18n/format';
import styles from './day-navigator.module.css';

interface DayNavigatorProps {
  day: string;
  today: string;
  onChange: (day: string) => void;
}

export function DayNavigator({ day, today, onChange }: DayNavigatorProps) {
  return (
    <div className={styles.navigator}>
      <Button variant="ghost" aria-label={fr.day.previousDay} onClick={() => onChange(addDaysToLocalDate(day, -1))}>
        ‹
      </Button>
      <h1 className={styles.title}>{formatLongDate(day)}</h1>
      <Button variant="ghost" aria-label={fr.day.nextDay} onClick={() => onChange(addDaysToLocalDate(day, 1))}>
        ›
      </Button>
      {day !== today && (
        <Button variant="secondary" className={styles.today} onClick={() => onChange(today)}>
          {fr.day.backToToday}
        </Button>
      )}
    </div>
  );
}
