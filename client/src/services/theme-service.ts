import { DEFAULT_THEME, SETTING_KEYS, THEMES, type ThemeId } from '../config/constants';
import { settingRepository } from '../db/setting-repository';

function isThemeId(value: string | undefined): value is ThemeId {
  return THEMES.some((theme) => theme === value);
}

export const themeService = {
  async getTheme(): Promise<ThemeId> {
    const stored = await settingRepository.get(SETTING_KEYS.theme);
    return isThemeId(stored) ? stored : DEFAULT_THEME;
  },

  setTheme(theme: ThemeId): Promise<void> {
    return settingRepository.set(SETTING_KEYS.theme, theme);
  },
};
