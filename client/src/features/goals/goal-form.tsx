import { useState, type FormEvent } from 'react';
import { MINUTES_PER_HOUR, type GoalError, type GoalInput, type GoalPeriod, type GoalResult, type GoalUnit, type IsoWeekday } from '@todoapp/shared';
import { Button } from '../../components/button';
import { CategorySelect } from '../../components/category-select';
import { fr } from '../../i18n/fr';
import { weekdayName } from '../../i18n/format';
import styles from './goal-form.module.css';

const UNITS: readonly GoalUnit[] = ['time', 'sessions'];
const PERIODS: readonly GoalPeriod[] = ['week', 'month'];
/** "Before Monday" leaves no day to count, so the deadline goes from Tuesday to Sunday. */
const DEADLINE_WEEKDAYS: readonly IsoWeekday[] = [2, 3, 4, 5, 6, 7];
const NONE = '';

const isUnit = (value: string): value is GoalUnit => UNITS.some((unit) => unit === value);
const isPeriod = (value: string): value is GoalPeriod => PERIODS.some((period) => period === value);
const toWeekday = (value: string): IsoWeekday | null => DEADLINE_WEEKDAYS.find((day) => String(day) === value) ?? null;

/** Time goals are typed in hours ("1,5") and stored in minutes. */
function toTarget(unit: GoalUnit, text: string): number {
  const value = Number(text.replace(',', '.'));
  return unit === 'time' ? Math.round(value * MINUTES_PER_HOUR) : value;
}

function fromTarget(unit: GoalUnit, target: number): string {
  return unit === 'time' ? String(target / MINUTES_PER_HOUR) : String(target);
}

interface GoalFormProps {
  initial: GoalInput | null;
  submitLabel: string;
  onSubmit: (input: GoalInput) => Promise<GoalResult>;
  onDone?: () => void;
}

export function GoalForm({ initial, submitLabel, onSubmit, onDone }: GoalFormProps) {
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? NONE);
  const [unit, setUnit] = useState<GoalUnit>(initial?.unit ?? 'time');
  const [target, setTarget] = useState(initial ? fromTarget(initial.unit, initial.target) : '');
  const [period, setPeriod] = useState<GoalPeriod>(initial?.period ?? 'week');
  const [beforeWeekday, setBeforeWeekday] = useState(initial?.beforeWeekday ? String(initial.beforeWeekday) : NONE);
  const [errors, setErrors] = useState<GoalError[]>([]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await onSubmit({ categoryId, unit, target: toTarget(unit, target), period, beforeWeekday: toWeekday(beforeWeekday) });
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors([]);
    if (initial === null) setTarget('');
    onDone?.();
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label>
        <span>{fr.goals.categoryLabel}</span>
        <CategorySelect value={categoryId} onChange={setCategoryId} leadingOptions={[{ value: NONE, label: fr.goals.chooseCategory }]} />
      </label>
      <label>
        <span>{fr.goals.unitLabel}</span>
        <select value={unit} onChange={(event) => isUnit(event.target.value) && setUnit(event.target.value)}>
          {UNITS.map((option) => (
            <option key={option} value={option}>{fr.goals.unitLabels[option]}</option>
          ))}
        </select>
      </label>
      <label>
        <span>{fr.goals.targetLabel(unit)}</span>
        <input inputMode="decimal" value={target} onChange={(event) => setTarget(event.target.value)} />
      </label>
      <label>
        <span>{fr.goals.periodLabel}</span>
        <select value={period} onChange={(event) => isPeriod(event.target.value) && setPeriod(event.target.value)}>
          {PERIODS.map((option) => (
            <option key={option} value={option}>{fr.goals.periodLabels[option]}</option>
          ))}
        </select>
      </label>
      {period === 'week' && (
        <label>
          <span>{fr.goals.beforeLabel}</span>
          <select value={beforeWeekday} onChange={(event) => setBeforeWeekday(event.target.value)}>
            <option value={NONE}>{fr.goals.noDeadline}</option>
            {DEADLINE_WEEKDAYS.map((weekday) => (
              <option key={weekday} value={weekday}>{weekdayName(weekday, 'long')}</option>
            ))}
          </select>
        </label>
      )}
      {errors.length > 0 && (
        <ul className={styles.errors} role="alert">
          {errors.map((error) => <li key={error}>{fr.goals.errors[error]}</li>)}
        </ul>
      )}
      <div className={styles.actions}>
        {onDone && initial !== null && <Button variant="ghost" onClick={onDone}>{fr.actions.cancel}</Button>}
        <Button type="submit" variant="primary">{submitLabel}</Button>
      </div>
    </form>
  );
}
