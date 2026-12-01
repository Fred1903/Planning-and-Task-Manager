import { useState } from 'react';
import { Button } from '../../components/button';
import { NEW_CALENDAR_COLOR } from '../../config/constants';
import { useCalendarSources } from '../../hooks/use-calendar-source';
import { fr } from '../../i18n/fr';
import { CalendarSourceForm } from './calendar-source-form';
import { CalendarSourceRow } from './calendar-source-row';
import styles from './google-calendar-settings.module.css';

const t = fr.google;

/** Google calendars connected through their secret iCal addresses, which only the server keeps. */
export function GoogleCalendarSettings() {
  const { state, isBusy, add, update, remove, refresh } = useCalendarSources();
  const [adding, setAdding] = useState(false);

  if (state.kind === 'loading') return null;
  if (state.kind === 'unreachable' || state.kind === 'authRequired') {
    return <p className={styles.status} data-error>{state.kind === 'authRequired' ? t.authRequired : t.unreachable}</p>;
  }

  const { calendars } = state;
  const showForm = adding || calendars.length === 0;

  return (
    <section className={styles.section}>
      {calendars.length === 0 && <p className={styles.hint}>{t.notConnected}</p>}
      <ul className={styles.calendars}>
        {calendars.map((calendar) => (
          <CalendarSourceRow
            key={calendar.id}
            calendar={calendar}
            isBusy={isBusy}
            onUpdate={(fields) => update(calendar.id, fields)}
            onRemove={() => remove(calendar.id)}
          />
        ))}
      </ul>
      {calendars.length > 0 && !showForm && (
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => setAdding(true)}>
            {t.addAnother}
          </Button>
          <Button variant="ghost" disabled={isBusy} onClick={() => void refresh()}>
            {isBusy ? t.busy : t.refresh}
          </Button>
        </div>
      )}
      {showForm && (
        <div className={styles.addPanel}>
          <h3 className={styles.addTitle}>{t.addTitle}</h3>
          <ol className={styles.steps}>
            {t.howTo.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <CalendarSourceForm
            initial={{ name: '', color: NEW_CALENDAR_COLOR }}
            requireUrl
            submitLabel={t.connect}
            isBusy={isBusy}
            onSubmit={async ({ name, color, url }) => {
              const ok = url !== undefined && (await add({ name, color, url }));
              if (ok) setAdding(false);
              return ok;
            }}
            onCancel={calendars.length > 0 ? () => setAdding(false) : undefined}
          />
        </div>
      )}
    </section>
  );
}
