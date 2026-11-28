import type { EditScope } from '@todoapp/shared';
import { Button } from './button';
import { fr } from '../i18n/fr';
import styles from './scope-choice.module.css';

interface ScopeChoiceProps {
  action: 'edit' | 'delete';
  onChoose: (scope: EditScope) => void;
  onCancel: () => void;
}

/** Asks whether an edit or deletion applies to one occurrence or to this one and the following. */
export function ScopeChoice({ action, onChoose, onCancel }: ScopeChoiceProps) {
  const isDelete = action === 'delete';
  const variant = isDelete ? 'danger' : 'secondary';

  return (
    <div className={styles.box} role="alertdialog" aria-label={fr.recurrence.label} data-action={action}>
      <span className={styles.question}>
        {isDelete ? fr.recurrence.scopeQuestionDelete : fr.recurrence.scopeQuestionEdit}
      </span>
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onCancel}>
          {fr.actions.cancel}
        </Button>
        <Button variant={variant} onClick={() => onChoose('this')}>
          {isDelete ? fr.recurrence.deleteThis : fr.recurrence.scopeThis}
        </Button>
        <Button variant={variant} onClick={() => onChoose('following')}>
          {isDelete ? fr.recurrence.deleteFollowing : fr.recurrence.scopeFollowing}
        </Button>
      </div>
    </div>
  );
}
