import { usePrayerActions, type PrayerEntry } from '../../hooks/use-prayers';
import { fr } from '../../i18n/fr';
import styles from './prayer-day-chips.module.css';

/** Compact row of the day's prayers (mobile week), each one a toggle. */
export function PrayerDayChips({ entries }: { entries: readonly PrayerEntry[] }) {
  const { setPrayerDone } = usePrayerActions();

  return (
    <div className={styles.chips} role="group" aria-label={fr.prayers.title}>
      {entries.map((entry) => {
        const name = fr.prayers.names[entry.prayer];
        return (
          <button
            key={entry.prayer}
            type="button"
            className={styles.chip}
            aria-pressed={entry.done}
            aria-label={entry.done ? fr.prayers.markOpen(name, entry.time) : fr.prayers.markDone(name, entry.time)}
            onClick={() => void setPrayerDone(entry.date, entry.prayer, !entry.done)}
          >
            <span className={styles.name}>{name}</span>
            <span className={styles.time}>{entry.time}</span>
          </button>
        );
      })}
    </div>
  );
}
