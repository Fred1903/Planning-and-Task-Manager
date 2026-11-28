import { Button } from './button';
import { fr } from '../i18n/fr';
import styles from './confirmation.module.css';

export interface ConfirmationAction {
  label: string;
  onClick: () => void;
}

interface ConfirmationProps {
  message: string;
  details?: string;
  actions: ConfirmationAction[];
  onCancel: () => void;
}

/** Inline confirmation for destructive actions. Every action is shown as a danger button. */
export function Confirmation({ message, details, actions, onCancel }: ConfirmationProps) {
  return (
    <div className={styles.box} role="alertdialog" aria-label={message}>
      <div className={styles.text}>
        <span className={styles.message}>{message}</span>
        {details && <span className={styles.details}>{details}</span>}
      </div>
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onCancel}>
          {fr.actions.cancel}
        </Button>
        {actions.map((action) => (
          <Button key={action.label} variant="danger" onClick={action.onClick}>
            {action.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
