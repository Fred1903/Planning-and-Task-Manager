import {
  DEFAULT_PALETTE,
  DEFAULT_THEME_MODE,
  PALETTES,
  SETTING_KEYS,
  THEME_MODES,
  type PaletteId,
  type ThemeMode,
} from '../config/constants';
import { settingRepository } from '../db/setting-repository';

function pick<T extends string>(options: readonly T[], value: string | undefined, fallback: T): T {
  return options.find((option) => option === value) ?? fallback;
}

export interface ThemeChoice {
  mode: ThemeMode;
  palette: PaletteId;
}

/** Appearance preferences (synced, so every device looks the same). */
export const themeService = {
  async getTheme(): Promise<ThemeChoice> {
    const [mode, palette] = await Promise.all([
      settingRepository.get(SETTING_KEYS.theme),
      settingRepository.get(SETTING_KEYS.palette),
    ]);
    return { mode: pick(THEME_MODES, mode, DEFAULT_THEME_MODE), palette: pick(PALETTES, palette, DEFAULT_PALETTE) };
  },

  setMode(mode: ThemeMode): Promise<void> {
    return settingRepository.set(SETTING_KEYS.theme, mode);
  },

  setPalette(palette: PaletteId): Promise<void> {
    return settingRepository.set(SETTING_KEYS.palette, palette);
  },
};
