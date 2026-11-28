import type { Category } from '@todoapp/shared';
import { weekdayName } from '../../i18n/format';
import { MonthCell, type MonthCellData } from './month-cell';
import styles from './month-grid.module.css';

const ISO_WEEKDAYS = [1, 2, 3, 4, 5, 6, 7] as const;

interface MonthGridProps {
  cells: readonly MonthCellData[];
  categories: readonly Category[];
  today: string;
  onSelect: (instanceKey: string) => void;
  onOpenDay: (day: string) => void;
}

export function MonthGrid({ cells, categories, today, onSelect, onOpenDay }: MonthGridProps) {
  return (
    <div className={styles.grid}>
      {ISO_WEEKDAYS.map((weekday) => (
        <span key={weekday} className={styles.weekday}>
          {weekdayName(weekday, 'short')}
        </span>
      ))}
      {cells.map((cell) => (
        <MonthCell
          key={cell.day}
          cell={cell}
          categories={categories}
          today={today}
          onSelect={onSelect}
          onOpenDay={onOpenDay}
        />
      ))}
    </div>
  );
}
