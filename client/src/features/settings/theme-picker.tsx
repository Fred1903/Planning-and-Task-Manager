import { PALETTES, THEME_MODES } from '../../config/constants';
import { useTheme } from '../../hooks/use-theme';
import { fr } from '../../i18n/fr';
import styles from './theme-picker.module.css';

/** Accent color (one swatch per palette) and light / dark / automatic mode. */
export function ThemePicker() {
  const { mode, palette, setMode, setPalette } = useTheme();

  return (
    <div className={styles.picker}>
      <fieldset className={styles.group}>
        <legend className={styles.legend}>{fr.settings.palette}</legend>
        <div className={styles.options}>
          {PALETTES.map((paletteId) => (
            <label key={paletteId} className={styles.swatchOption}>
              <input
                type="radio"
                name="palette"
                checked={palette === paletteId}
                onChange={() => void setPalette(paletteId)}
              />
              <span className={styles.swatch} data-palette={paletteId} aria-hidden />
              <span>{fr.settings.paletteLabels[paletteId]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className={styles.group}>
        <legend className={styles.legend}>{fr.settings.mode}</legend>
        <div className={styles.options}>
          {THEME_MODES.map((modeId) => (
            <label key={modeId} className={styles.option}>
              <input type="radio" name="mode" checked={mode === modeId} onChange={() => void setMode(modeId)} />
              <span>{fr.settings.modeLabels[modeId]}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
