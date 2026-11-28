import { usePrayerActions, type PrayerEntry } from '../../hooks/use-prayers';
import { fr } from '../../i18n/fr';
import styles from './prayer-checklist.module.css';

/** The day's five prayers with a checkbox each; can be checked later in the day. */
export function PrayerChecklist({ entries }: { entries: readonly PrayerEntry[] }) {
  const { setPrayerDone } = usePrayerActions();
  const done = entries.filter((entry) => entry.done).length;

  return (
    <section className={styles.section}>
      <h3 className={styles.title}>
        {fr.prayers.title}
        <span className={styles.count} data-complete={done === entries.length}>
          {fr.prayers.count(done, entries.length)}
        </span>
      </h3>
      <ul className={styles.list}>
        {entries.map((entry) => {
          const name = fr.prayers.names[entry.prayer];
          return (
            <li key={entry.prayer}>
              <label className={styles.row} data-done={entry.done}>
                <input
                  type="checkbox"
                  checked={entry.done}
                  aria-label={entry.done ? fr.prayers.markOpen(name, entry.time) : fr.prayers.markDone(name, entry.time)}
                  onChange={(event) => void setPrayerDone(entry.date, entry.prayer, event.target.checked)}
                />
                <span className={styles.name}>{name}</span>
                <span className={styles.time}>{entry.time}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
