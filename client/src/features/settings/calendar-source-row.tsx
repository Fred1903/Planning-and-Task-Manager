import { useState } from 'react';
import type { CalendarSourceStatus } from '@todoapp/shared';
import { Confirmation } from '../../components/confirmation';
import { Menu } from '../../components/menu';
import { fr } from '../../i18n/fr';
import { formatDateTime } from '../../i18n/format';
import type { CalendarSourceFields } from '../../services/calendar-source-service';
import { CalendarSourceForm } from './calendar-source-form';
import styles from './google-calendar-settings.module.css';

const t = fr.google;

interface CalendarSourceRowProps {
  calendar: CalendarSourceStatus;
  isBusy: boolean;
  onUpdate: (fields: CalendarSourceFields) => Promise<boolean>;
  onRemove: () => Promise<boolean>;
}

/** One connected calendar: status, rename / recolor / new address, disconnect. */
export function CalendarSourceRow({ calendar, isBusy, onUpdate, onRemove }: CalendarSourceRowProps) {
  const [mode, setMode] = useState<'view' | 'edit' | 'confirmRemove'>('view');

  if (mode === 'edit') {
    return (
      <li className={styles.calendar}>
        <CalendarSourceForm
          initial={calendar}
          requireUrl={false}
          submitLabel={fr.actions.save}
          isBusy={isBusy}
          onSubmit={async (fields) => {
            const ok = await onUpdate(fields);
            if (ok) setMode('view');
            return ok;
          }}
          onCancel={() => setMode('view')}
        />
      </li>
    );
  }

  return (
    <li className={styles.calendar} style={{ '--calendar-color': calendar.color }} data-error={calendar.lastError !== null}>
      <div className={styles.calendarHeader}>
        <span className={styles.dot} aria-hidden />
        <span className={styles.calendarName}>{calendar.name}</span>
        <Menu
          label={t.actionsFor(calendar.name)}
          actions={[
            { label: fr.actions.edit, onClick: () => setMode('edit') },
            { label: t.disconnect, danger: true, onClick: () => setMode('confirmRemove') },
          ]}
        />
      </div>
      <p className={styles.calendarStatus}>
        {t.eventCount(calendar.eventCount)}
        {calendar.lastRefreshAt && ` · ${t.lastRefresh(formatDateTime(calendar.lastRefreshAt))}`}
      </p>
      {calendar.lastError && <p className={styles.error}>{t.error(calendar.lastError)}</p>}
      {mode === 'confirmRemove' && (
        <Confirmation
          message={t.disconnectQuestion(calendar.name)}
          details={t.disconnectDetails}
          actions={[{ label: t.disconnect, onClick: () => void onRemove() }]}
          onCancel={() => setMode('view')}
        />
      )}
    </li>
  );
}
