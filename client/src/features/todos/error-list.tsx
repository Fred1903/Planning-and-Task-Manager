import type { TodoError } from '@todoapp/shared';
import { fr } from '../../i18n/fr';
import styles from './error-list.module.css';

export function ErrorList({ errors }: { errors: TodoError[] }) {
  if (errors.length === 0) {
    return null;
  }
  return (
    <ul className={styles.errors} role="alert">
      {errors.map((error) => (
        <li key={error}>{fr.todos.errors[error]}</li>
      ))}
    </ul>
  );
}
