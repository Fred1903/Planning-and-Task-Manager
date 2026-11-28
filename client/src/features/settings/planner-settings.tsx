import { useEffect, useState, type FormEvent } from 'react';
import { MINUTES_PER_HOUR, type PlannerSettings as Settings } from '@todoapp/shared';
import { Button } from '../../components/button';
import { usePlannerActions, usePlannerSettings } from '../../hooks/use-planner';
import { fr } from '../../i18n/fr';
import styles from './planner-settings.module.css';

const t = fr.planner.settings;

/** Limits used by "Proposer un planning". Hours are typed, minutes stored. */
export function PlannerSettings() {
  const stored = usePlannerSettings();
  const { savePlannerSettings } = usePlannerActions();
  const [draft, setDraft] = useState<Settings | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (stored !== undefined) setDraft(stored);
  }, [stored]);

  if (draft === null) return null;
  const update = (changes: Partial<Settings>) => setDraft({ ...draft, ...changes });
  const toInt = (text: string) => (text.trim() === '' ? Number.NaN : Number(text));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft === null) return;
    setMessage((await savePlannerSettings(draft)) ? t.saved : t.invalid);
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{t.title}</h2>
      <p className={styles.hint}>{t.hint}</p>
      <form className={styles.form} onSubmit={handleSubmit}>
        <label>
          <span>{t.dayStart}</span>
          <input type="time" value={draft.dayStart} onChange={(event) => update({ dayStart: event.target.value })} />
        </label>
        <label>
          <span>{t.dayEnd}</span>
          <input type="time" value={draft.dayEnd} onChange={(event) => update({ dayEnd: event.target.value })} />
        </label>
        <label>
          <span>{t.maxHoursPerDay}</span>
          <input
            inputMode="decimal"
            value={Number.isNaN(draft.maxMinutesPerDay) ? '' : draft.maxMinutesPerDay / MINUTES_PER_HOUR}
            onChange={(event) => update({ maxMinutesPerDay: Math.round(toInt(event.target.value.replace(',', '.')) * MINUTES_PER_HOUR) })}
          />
        </label>
        <label>
          <span>{t.sessionMinutes}</span>
          <input inputMode="numeric" value={Number.isNaN(draft.sessionMinutes) ? '' : draft.sessionMinutes} onChange={(event) => update({ sessionMinutes: toInt(event.target.value) })} />
        </label>
        <label>
          <span>{t.breakMinutes}</span>
          <input inputMode="numeric" value={Number.isNaN(draft.breakMinutes) ? '' : draft.breakMinutes} onChange={(event) => update({ breakMinutes: toInt(event.target.value) })} />
        </label>
        <label>
          <span>{t.maxActivities}</span>
          <input inputMode="numeric" value={Number.isNaN(draft.maxActivitiesPerDay) ? '' : draft.maxActivitiesPerDay} onChange={(event) => update({ maxActivitiesPerDay: toInt(event.target.value) })} />
        </label>
        <div className={styles.actions}>
          {message && <span role="status">{message}</span>}
          <Button type="submit" variant="primary">{t.save}</Button>
        </div>
      </form>
    </section>
  );
}
