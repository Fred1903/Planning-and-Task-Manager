import { MINUTES_PER_HOUR, timeToMinutes, type Category } from '@todoapp/shared';
import type { PrayerEntry } from '../../hooks/use-prayers';
import { PrayerMarker } from '../prayers/prayer-marker';
import { CalendarEventBlock } from './calendar-event-block';
import { useCalendarDroppable } from './dnd/use-calendar-dnd';
import { gridItemKey, type GridItem } from './grid-items';
import { TimeGridBlock } from './time-grid-block';
import styles from './time-grid.module.css';

interface TimeGridColumnProps {
  day: string;
  items: readonly GridItem[];
  startHour: number;
  hourCount: number;
  /** Offset of the "now" line in hours from the top, or null when not shown. */
  nowOffset: number | null;
  categories: readonly Category[];
  prayers: readonly PrayerEntry[];
  compactPrayers: boolean;
  onSelect: (instanceKey: string) => void;
}

/** One day of the hour grid; dropping a to-do here plans it at the drop position. */
export function TimeGridColumn(props: TimeGridColumnProps) {
  const { day, items, startHour, hourCount, nowOffset, categories, prayers, compactPrayers, onSelect } = props;
  const { ref, isOver } = useCalendarDroppable(`timed:${day}`, { kind: 'timed', day, startHour, hourCount });
  const topOf = (minutes: number) => minutes / MINUTES_PER_HOUR - startHour;

  return (
    <div ref={ref} className={styles.column} data-day={day} data-over={isOver}>
      {items.map((item) =>
        item.kind === 'todo' ? (
          <TimeGridBlock key={gridItemKey(item)} block={item} top={topOf(item.startMinutes)} categories={categories} onSelect={onSelect} />
        ) : (
          <CalendarEventBlock key={gridItemKey(item)} {...item} top={topOf(item.startMinutes)} />
        ),
      )}
      {prayers.map((entry) => (
        <PrayerMarker key={entry.prayer} entry={entry} top={topOf(timeToMinutes(entry.time))} compact={compactPrayers} />
      ))}
      {nowOffset !== null && <div className={styles.now} style={{ '--top': nowOffset }} aria-hidden />}
    </div>
  );
}
