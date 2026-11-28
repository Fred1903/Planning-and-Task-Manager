import { useEffect, useState } from 'react';
import { PROFILE_NAME_MAX_LENGTH } from '../../config/constants';
import { useProfileActions, useProfileName } from '../../hooks/use-profile';
import { fr } from '../../i18n/fr';
import styles from './profile-settings.module.css';

/** First name used in the header greeting; saved when the field loses focus. */
export function ProfileSettings() {
  const savedName = useProfileName();
  const { setProfileName } = useProfileActions();
  const [name, setName] = useState(savedName);

  useEffect(() => setName(savedName), [savedName]);

  return (
    <label className={styles.field}>
      <span>{fr.settings.nameLabel}</span>
      <input
        value={name}
        maxLength={PROFILE_NAME_MAX_LENGTH}
        placeholder={fr.settings.namePlaceholder}
        autoComplete="given-name"
        onChange={(event) => setName(event.target.value)}
        onBlur={() => void setProfileName(name)}
      />
    </label>
  );
}
