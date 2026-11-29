import type { CalendarEventSlot } from '@todoapp/shared';
import { fr } from '../../i18n/fr';
import { eventColorStyle } from './event-color';
import styles from './event-chips.module.css';

/** Imported events shown as small read-only chips (all-day events, month cells). */
export function EventChips({ slots }: { slots: readonly CalendarEventSlot[] }) {
  if (slots.length === 0) return null;
  return (
    <ul className={styles.chips}>
      {slots.map((slot) => (
        <li key={`${slot.event.id}:${slot.day}`} className={styles.chip} style={eventColorStyle(slot.event)} title={`${slot.event.title} · ${fr.google.readOnly}`}>
          {slot.startTime === null ? null : <span className={styles.time}>{slot.startTime}</span>}
          <span className={styles.title}>{slot.event.title}</span>
        </li>
      ))}
    </ul>
  );
}
