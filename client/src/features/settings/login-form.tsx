import { useState, type FormEvent } from 'react';
import { Button } from '../../components/button';
import { useAuthActions } from '../../hooks/use-auth';
import { fr } from '../../i18n/fr';
import type { LoginOutcome } from '../../services/auth-service';
import styles from './sync-settings.module.css';

const ERRORS: Record<Exclude<LoginOutcome, 'ok'>, string> = {
  wrongPassword: fr.sync.wrongPassword,
  locked: fr.sync.locked,
  unreachable: fr.sync.loginUnreachable,
};

/** Password asked once per device; the server then gives it a token. */
export function LoginForm() {
  const { login } = useAuthActions();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<LoginOutcome | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const result = await login(password);
    setBusy(false);
    setOutcome(result);
    if (result === 'ok') setPassword('');
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <p className={styles.hint}>{fr.sync.loginHint}</p>
      <label>
        <span>{fr.sync.passwordLabel}</span>
        <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
      </label>
      {outcome !== null && outcome !== 'ok' && (
        <p className={styles.error} role="alert">
          {ERRORS[outcome]}
        </p>
      )}
      <Button type="submit" variant="primary" disabled={busy || password === ''}>
        {busy ? fr.sync.loggingIn : fr.sync.login}
      </Button>
    </form>
  );
}
