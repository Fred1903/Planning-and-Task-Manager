import { useState, type FormEvent } from 'react';
import { Button } from '../../components/button';
import { useCalendarSource } from '../../hooks/use-calendar-source';
import { fr } from '../../i18n/fr';
import { formatDateTime } from '../../i18n/format';
import styles from './google-calendar-settings.module.css';

const t = fr.google;

/** Connects Google Calendar through its secret iCal address, which only the server keeps. */
export function GoogleCalendarSettings() {
  const { state, isBusy, connect, refresh } = useCalendarSource();
  const [url, setUrl] = useState('');
  const [invalid, setInvalid] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ok = await connect(url);
    setInvalid(!ok);
    if (ok) setUrl('');
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{t.title}</h2>
      {state.kind === 'unreachable' && <p className={styles.status} data-error>{t.unreachable}</p>}
      {state.kind === 'ready' && (
        <div className={styles.status} role="status" data-error={state.status.lastError !== null}>
          <p>{state.status.configured ? t.connected(state.status.eventCount) : t.notConnected}</p>
          {state.status.lastRefreshAt && <p>{t.lastRefresh(formatDateTime(state.status.lastRefreshAt))}</p>}
          {state.status.lastError && <p>{t.error(state.status.lastError)}</p>}
        </div>
      )}
      {state.kind === 'ready' && state.status.configured && (
        <div className={styles.actions}>
          <Button variant="secondary" disabled={isBusy} onClick={() => void refresh()}>
            {isBusy ? t.busy : t.refresh}
          </Button>
          <Button variant="ghost" disabled={isBusy} onClick={() => void connect(null)}>
            {t.disconnect}
          </Button>
        </div>
      )}
      {state.kind === 'ready' && !state.status.configured && (
        <form className={styles.form} onSubmit={handleSubmit}>
          <ol className={styles.steps}>
            {t.howTo.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <label>
            <span>{t.urlLabel}</span>
            <input type="url" inputMode="url" placeholder={t.urlPlaceholder} value={url} onChange={(event) => setUrl(event.target.value)} />
          </label>
          <p className={styles.hint}>{t.secretWarning}</p>
          {invalid && <p className={styles.error} role="alert">{t.invalid}</p>}
          <Button type="submit" variant="primary" disabled={isBusy || url.trim() === ''}>
            {isBusy ? t.busy : t.connect}
          </Button>
        </form>
      )}
    </section>
  );
}
