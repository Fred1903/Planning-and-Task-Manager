import { MINUTES_PER_HOUR, type CalendarEventSlot } from '@todoapp/shared';
import { SHORT_BLOCK_MINUTES } from '../../config/constants';
import { fr } from '../../i18n/fr';
import { eventColorStyle } from './event-color';
import styles from './time-grid.module.css';

interface CalendarEventBlockProps {
  slot: CalendarEventSlot;
  startMinutes: number;
  endMinutes: number;
  lane: number;
  laneCount: number;
  /** Position from the top of the grid, in hours. */
  top: number;
}

/** An imported Google Calendar event on the hour grid: read-only, not draggable. */
export function CalendarEventBlock({ slot, startMinutes, endMinutes, lane, laneCount, top }: CalendarEventBlockProps) {
  return (
    <div
      className={styles.eventBlock}
      data-short={endMinutes - startMinutes < SHORT_BLOCK_MINUTES}
      title={`${slot.event.title} · ${fr.google.readOnly}`}
      style={{
        ...eventColorStyle(slot.event),
        '--top': top,
        '--height': (endMinutes - startMinutes) / MINUTES_PER_HOUR,
        '--lane': lane,
        '--lane-count': laneCount,
      }}
    >
      <span className={styles.blockTime}>
        {fr.day.timeRange(slot.startTime ?? '', slot.endTime ?? '')} · {fr.google.badge}
      </span>
      <span className={styles.blockTitle}>{slot.event.title}</span>
    </div>
  );
}
