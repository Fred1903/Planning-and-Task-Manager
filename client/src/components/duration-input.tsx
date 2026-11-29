import { MINUTES_PER_HOUR } from '@todoapp/shared';
import { fr } from '../i18n/fr';
import styles from './duration-input.module.css';

interface DurationInputProps {
  label: string;
  /** Minutes, null when empty. */
  value: number | null;
  onChange: (minutes: number | null) => void;
}

const toText = (value: number) => (value === 0 ? '' : String(value));

/** Duration typed as hours + minutes, stored in minutes (e.g. 90 min shows as 1 h 30). */
export function DurationInput({ label, value, onChange }: DurationInputProps) {
  const hours = value === null ? '' : toText(Math.floor(value / MINUTES_PER_HOUR));
  const minutes = value === null ? '' : toText(value % MINUTES_PER_HOUR);

  function update(nextHours: string, nextMinutes: string) {
    onChange(nextHours === '' && nextMinutes === '' ? null : Number(nextHours || 0) * MINUTES_PER_HOUR + Number(nextMinutes || 0));
  }

  return (
    <fieldset className={styles.field}>
      <legend className={styles.legend}>{label}</legend>
      <div className={styles.inputs}>
        <label className={styles.part}>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={hours}
            aria-label={fr.duration.hoursLabel}
            onChange={(event) => update(event.target.value, minutes)}
          />
          <span aria-hidden>{fr.duration.hoursUnit}</span>
        </label>
        <label className={styles.part}>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={minutes}
            aria-label={fr.duration.minutesLabel}
            onChange={(event) => update(hours, event.target.value)}
          />
          <span aria-hidden>{fr.duration.minutesUnit}</span>
        </label>
      </div>
    </fieldset>
  );
}
