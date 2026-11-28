import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { DEFAULT_THEME, type ThemeId } from '../config/constants';
import { themeService } from '../services/theme-service';

export function useTheme(): { theme: ThemeId; setTheme: (theme: ThemeId) => Promise<void> } {
  const theme = useLiveQuery(() => themeService.getTheme(), []) ?? DEFAULT_THEME;
  return { theme, setTheme: themeService.setTheme };
}

/** Applies the stored theme to the document root, where themes.css reads it. */
export function useApplyTheme(): void {
  const { theme } = useTheme();
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
}
