import { THEMES } from '../../config/constants';
import { useTheme } from '../../hooks/use-theme';
import { fr } from '../../i18n/fr';
import styles from './theme-picker.module.css';

export function ThemePicker() {
  const { theme, setTheme } = useTheme();

  return (
    <fieldset className={styles.picker}>
      <legend className={styles.legend}>{fr.settings.theme}</legend>
      {THEMES.map((themeId) => (
        <label key={themeId} className={styles.option}>
          <input
            type="radio"
            name="theme"
            value={themeId}
            checked={theme === themeId}
            onChange={() => void setTheme(themeId)}
          />
          <span>{fr.settings.themeLabels[themeId]}</span>
        </label>
      ))}
    </fieldset>
  );
}
