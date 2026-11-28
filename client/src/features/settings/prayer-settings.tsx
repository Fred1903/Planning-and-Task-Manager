import { useEffect, useState, type FormEvent } from 'react';
import { ASR_MADHABS, PRAYER_METHODS, type PrayerSettings as Settings } from '@todoapp/shared';
import { Button } from '../../components/button';
import { PRAYER_NOTIFY_OPTIONS } from '../../config/constants';
import { usePrayerActions, usePrayerSettings } from '../../hooks/use-prayers';
import { fr } from '../../i18n/fr';
import { PrayerLocationFields } from './prayer-location-fields';
import styles from './prayer-settings.module.css';

const OFF = '';
const t = fr.prayers.settings;

function pick<T extends string>(options: readonly T[], value: string): T | undefined {
  return options.find((option) => option === value);
}

export function PrayerSettings() {
  const stored = usePrayerSettings();
  const { savePrayerSettings } = usePrayerActions();
  const [draft, setDraft] = useState<Settings | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (stored !== undefined) setDraft(stored);
  }, [stored]);

  if (draft === null) return null;
  const update = (changes: Partial<Settings>) => setDraft({ ...draft, ...changes });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft === null) return;
    if (draft.enabled && draft.latitude === null) {
      setMessage(t.needLocation);
      return;
    }
    if (draft.notifyMinutesBefore !== null && 'Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
    setMessage((await savePrayerSettings(draft)) ? t.saved : t.invalid);
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{fr.prayers.title}</h2>
      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.toggle}>
          <input type="checkbox" checked={draft.enabled} onChange={(event) => update({ enabled: event.target.checked })} />
          {t.enabled}
        </label>
        <PrayerLocationFields draft={draft} onChange={update} />
        <label>
          <span>{t.method}</span>
          <select value={draft.method} onChange={(event) => update({ method: pick(PRAYER_METHODS, event.target.value) ?? draft.method })}>
            {PRAYER_METHODS.map((method) => <option key={method} value={method}>{fr.prayers.methodLabels[method]}</option>)}
          </select>
        </label>
        <label>
          <span>{t.madhab}</span>
          <select value={draft.madhab} onChange={(event) => update({ madhab: pick(ASR_MADHABS, event.target.value) ?? draft.madhab })}>
            {ASR_MADHABS.map((madhab) => <option key={madhab} value={madhab}>{fr.prayers.madhabLabels[madhab]}</option>)}
          </select>
        </label>
        <label>
          <span>{t.notifications}</span>
          <select
            value={draft.notifyMinutesBefore ?? OFF}
            onChange={(event) => update({ notifyMinutesBefore: event.target.value === OFF ? null : Number(event.target.value) })}
          >
            <option value={OFF}>{t.notificationsOff}</option>
            {PRAYER_NOTIFY_OPTIONS.map((minutes) => <option key={minutes} value={minutes}>{t.notifyBefore(minutes)}</option>)}
          </select>
        </label>
        <p className={styles.hint}>{t.notificationsHint}</p>
        {draft.notifyMinutesBefore !== null && 'Notification' in window && Notification.permission === 'denied' && (
          <p className={styles.hint}>{t.notificationsDenied}</p>
        )}
        <div className={styles.actions}>
          {message && <span role="status">{message}</span>}
          <Button type="submit" variant="primary">{t.save}</Button>
        </div>
      </form>
    </section>
  );
}
