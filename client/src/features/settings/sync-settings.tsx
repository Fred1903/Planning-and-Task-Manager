import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../components/button';
import { useAuthActions } from '../../hooks/use-auth';
import { useSyncActions, useSyncStatus } from '../../hooks/use-sync';
import { fr } from '../../i18n/fr';
import { formatDateTime } from '../../i18n/format';
import { LoginForm } from './login-form';
import styles from './sync-settings.module.css';

export function SyncSettings() {
  const status = useSyncStatus();
  const { isSyncing, syncNow, setServerUrl } = useSyncActions();
  const { logout } = useAuthActions();
  const [url, setUrl] = useState('');

  useEffect(() => {
    if (status !== undefined) setUrl(status.serverUrl);
  }, [status?.serverUrl]);

  if (status === undefined) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await setServerUrl(url);
    await syncNow();
  }

  const message =
    status.lastError === 'offline'
      ? fr.sync.offline
      : status.lastError === 'auth'
        ? fr.sync.authRequired
        : status.lastError === 'unreachable'
        ? fr.sync.unreachable
        : status.lastSuccessAt === null
          ? fr.sync.never
          : fr.sync.lastSuccess(formatDateTime(status.lastSuccessAt));

  return (
    <section className={styles.section}>
      <p className={styles.status} data-error={status.lastError !== null} role="status">
        {message}
      </p>
      {status.lastError === 'auth' ? (
        <LoginForm />
      ) : (
        <Button variant="primary" disabled={isSyncing} onClick={() => void syncNow()}>
          {isSyncing ? fr.sync.syncing : fr.sync.syncNow}
        </Button>
      )}
      {status.signedIn && status.lastError !== 'auth' && (
        <Button variant="ghost" onClick={() => void logout()}>
          {fr.sync.logout}
        </Button>
      )}
      <form className={styles.form} onSubmit={handleSubmit}>
        <label>
          <span>{fr.sync.serverLabel}</span>
          <input
            type="url"
            inputMode="url"
            placeholder={fr.sync.serverPlaceholder}
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
        </label>
        <span className={styles.hint}>{fr.sync.serverHint}</span>
        <Button type="submit" variant="secondary">
          {fr.sync.saveServer}
        </Button>
      </form>
    </section>
  );
}
