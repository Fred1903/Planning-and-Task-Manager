import { usePrayerActions, type PrayerEntry } from '../../hooks/use-prayers';
import { fr } from '../../i18n/fr';
import styles from './prayer-marker.module.css';

interface PrayerMarkerProps {
  entry: PrayerEntry;
  /** Position from the top of the grid, in hours. */
  top: number;
  /** Narrow columns (week): name only. */
  compact: boolean;
}

/** A prayer on the hour grid: a line drawn above activities, with a chip to mark it done. Never blocks the slot. */
export function PrayerMarker({ entry, top, compact }: PrayerMarkerProps) {
  const { setPrayerDone } = usePrayerActions();
  const name = fr.prayers.names[entry.prayer];

  return (
    <div className={styles.marker} style={{ '--top': top }} data-done={entry.done}>
      <button
        type="button"
        className={styles.chip}
        aria-pressed={entry.done}
        aria-label={entry.done ? fr.prayers.markOpen(name, entry.time) : fr.prayers.markDone(name, entry.time)}
        title={`${name} ${entry.time}`}
        onClick={() => void setPrayerDone(entry.date, entry.prayer, !entry.done)}
      >
        <span aria-hidden>{entry.done ? '✓' : '☾'}</span>
        {compact ? name : `${name} ${entry.time}`}
      </button>
    </div>
  );
}
