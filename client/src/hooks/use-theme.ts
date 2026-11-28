import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { DARK_SCHEME_QUERY, DEFAULT_PALETTE, DEFAULT_THEME_MODE } from '../config/constants';
import { themeService, type ThemeChoice } from '../services/theme-service';
import { useMediaQuery } from './use-media-query';

const DEFAULT_CHOICE: ThemeChoice = { mode: DEFAULT_THEME_MODE, palette: DEFAULT_PALETTE };

export function useTheme() {
  const choice = useLiveQuery(() => themeService.getTheme(), []) ?? DEFAULT_CHOICE;
  return { ...choice, setMode: themeService.setMode, setPalette: themeService.setPalette };
}

/** Applies palette and mode to <html>, where themes.css reads them; "auto" follows the device. */
export function useApplyTheme(): void {
  const { mode, palette } = useTheme();
  const prefersDark = useMediaQuery(DARK_SCHEME_QUERY);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.palette = palette;
    root.dataset.mode = mode === 'auto' ? (prefersDark ? 'dark' : 'light') : mode;
  }, [mode, palette, prefersDark]);
}
