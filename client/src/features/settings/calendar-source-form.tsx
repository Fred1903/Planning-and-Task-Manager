import { useState, type FormEvent } from 'react';
import { Button } from '../../components/button';
import { fr } from '../../i18n/fr';
import type { CalendarSourceFields } from '../../services/calendar-source-service';
import styles from './google-calendar-settings.module.css';

const t = fr.google;

interface CalendarSourceFormProps {
  initial: { name: string; color: string };
  /** Adding: the address is required. Editing: an empty address keeps the current one. */
  requireUrl: boolean;
  submitLabel: string;
  isBusy: boolean;
  onSubmit: (fields: CalendarSourceFields) => Promise<boolean>;
  onCancel?: () => void;
}

export function CalendarSourceForm({ initial, requireUrl, submitLabel, isBusy, onSubmit, onCancel }: CalendarSourceFormProps) {
  const [name, setName] = useState(initial.name);
  const [color, setColor] = useState(initial.color);
  const [url, setUrl] = useState('');
  const [invalid, setInvalid] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ok = await onSubmit({ name, color, ...(url.trim() === '' ? {} : { url }) });
    setInvalid(!ok);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.nameRow}>
        <label className={styles.colorField}>
          <span className={styles.srOnly}>{t.colorLabel}</span>
          <input type="color" value={color} onChange={(event) => setColor(event.target.value)} />
        </label>
        <label>
          <span>{t.nameLabel}</span>
          <input value={name} placeholder={t.namePlaceholder} onChange={(event) => setName(event.target.value)} />
        </label>
      </div>
      <label>
        <span>{t.urlLabel}</span>
        <input
          type="url"
          inputMode="url"
          placeholder={requireUrl ? t.urlPlaceholder : t.keepUrlPlaceholder}
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
      </label>
      <p className={styles.hint}>{t.secretWarning}</p>
      {invalid && <p className={styles.error} role="alert">{t.invalid}</p>}
      <div className={styles.actions}>
        <Button type="submit" variant="primary" disabled={isBusy || name.trim() === '' || (requireUrl && url.trim() === '')}>
          {isBusy ? t.busy : submitLabel}
        </Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            {fr.actions.cancel}
          </Button>
        )}
      </div>
    </form>
  );
}
