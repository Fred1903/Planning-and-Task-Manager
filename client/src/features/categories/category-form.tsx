import { useState, type FormEvent } from 'react';
import type { CategoryChanges, CategoryError, CategoryResult } from '@todoapp/shared';
import { Button } from '../../components/button';
import { fr } from '../../i18n/fr';
import styles from './category-form.module.css';

interface CategoryFormProps {
  initialValues: CategoryChanges;
  submitLabel: string;
  onSubmit: (values: CategoryChanges) => Promise<CategoryResult>;
  onSuccess?: () => void;
  onCancel?: () => void;
  resetOnSuccess?: boolean;
}

export function CategoryForm({
  initialValues,
  submitLabel,
  onSubmit,
  onSuccess,
  onCancel,
  resetOnSuccess = false,
}: CategoryFormProps) {
  const [name, setName] = useState(initialValues.name);
  const [color, setColor] = useState(initialValues.color);
  const [icon, setIcon] = useState(initialValues.icon ?? '');
  const [errors, setErrors] = useState<CategoryError[]>([]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await onSubmit({ name, color, icon });
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors([]);
    if (resetOnSuccess) {
      setName(initialValues.name);
      setIcon(initialValues.icon ?? '');
    }
    onSuccess?.();
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.fields}>
        <label className={styles.colorField}>
          <span className={styles.srOnly}>{fr.categories.colorLabel}</span>
          <input type="color" value={color} onChange={(event) => setColor(event.target.value)} />
        </label>
        <label className={styles.iconField}>
          <span className={styles.srOnly}>{fr.categories.iconLabel}</span>
          <input
            value={icon}
            placeholder={fr.categories.iconPlaceholder}
            onChange={(event) => setIcon(event.target.value)}
          />
        </label>
        <label className={styles.nameField}>
          <span className={styles.srOnly}>{fr.categories.nameLabel}</span>
          <input
            value={name}
            placeholder={fr.categories.namePlaceholder}
            onChange={(event) => setName(event.target.value)}
            autoFocus={onCancel !== undefined}
          />
        </label>
      </div>
      {errors.length > 0 && (
        <ul className={styles.errors} role="alert">
          {errors.map((error) => (
            <li key={error}>{fr.categories.errors[error]}</li>
          ))}
        </ul>
      )}
      <div className={styles.actions}>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            {fr.actions.cancel}
          </Button>
        )}
        <Button type="submit" variant="primary">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
