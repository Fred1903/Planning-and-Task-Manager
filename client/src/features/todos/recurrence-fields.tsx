import { getISODay } from 'date-fns';
import {
  DAYS_PER_WEEK,
  parseLocalDate,
  type IsoWeekday,
  type RecurrenceFrequency,
  type RecurrenceRule,
} from '@todoapp/shared';
import { fr } from '../../i18n/fr';
import { weekdayName } from '../../i18n/format';
import styles from './recurrence-fields.module.css';

const FREQUENCIES: readonly RecurrenceFrequency[] = ['daily', 'weekly', 'monthly'];
const WEEKDAYS: readonly IsoWeekday[] = [1, 2, 3, 4, 5, 6, 7];
const NONE = 'none';

function isFrequency(value: string): value is RecurrenceFrequency {
  return FREQUENCIES.some((frequency) => frequency === value);
}

interface RecurrenceFieldsProps {
  value: RecurrenceRule | null;
  onChange: (rule: RecurrenceRule | null) => void;
  /** First day of the series; its weekday is the default for weekly rules. */
  startDate: string;
}

export function RecurrenceFields({ value, onChange, startDate }: RecurrenceFieldsProps) {
  const startWeekday = getISODay(parseLocalDate(startDate));
  const selectedWeekdays = value === null || value.weekdays.length === 0 ? [startWeekday] : value.weekdays;

  function changeFrequency(frequency: string) {
    onChange(isFrequency(frequency) ? { frequency, interval: 1, weekdays: [], until: value?.until ?? null } : null);
  }

  function toggleWeekday(weekday: IsoWeekday) {
    if (value === null) return;
    const weekdays = selectedWeekdays.includes(weekday)
      ? selectedWeekdays.filter((selected) => selected !== weekday)
      : [...selectedWeekdays, weekday];
    onChange({ ...value, weekdays: weekdays.filter((day): day is IsoWeekday => day >= 1 && day <= DAYS_PER_WEEK) });
  }

  return (
    <fieldset className={styles.fields}>
      <label>
        <span>{fr.recurrence.label}</span>
        <select value={value?.frequency ?? NONE} onChange={(event) => changeFrequency(event.target.value)}>
          {[NONE, ...FREQUENCIES].map((frequency) => (
            <option key={frequency} value={frequency}>
              {fr.recurrence.frequencyLabels[isFrequency(frequency) ? frequency : 'none']}
            </option>
          ))}
        </select>
      </label>
      {value !== null && (
        <>
          <label>
            <span>{fr.recurrence.every}</span>
            <span className={styles.interval}>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                value={Number.isNaN(value.interval) ? '' : value.interval}
                onChange={(event) => onChange({ ...value, interval: Number(event.target.value) })}
              />
              {fr.recurrence.unitLabels[value.frequency]}
            </span>
          </label>
          <label>
            <span>{fr.recurrence.untilLabel}</span>
            <input
              type="date"
              value={value.until ?? ''}
              onChange={(event) => onChange({ ...value, until: event.target.value === '' ? null : event.target.value })}
            />
          </label>
          {value.frequency === 'weekly' && (
            <div className={styles.weekdays} role="group" aria-label={fr.recurrence.weekdaysLabel}>
              {WEEKDAYS.map((weekday) => (
                <button
                  key={weekday}
                  type="button"
                  className={styles.weekday}
                  aria-pressed={selectedWeekdays.includes(weekday)}
                  onClick={() => toggleWeekday(weekday)}
                >
                  {weekdayName(weekday, 'short')}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </fieldset>
  );
}
