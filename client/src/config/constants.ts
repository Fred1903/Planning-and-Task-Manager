import type { TimelineRange, TodoPriority } from '@todoapp/shared';

export const DB_NAME = 'todoapp';

export const THEMES = ['light', 'dark'] as const;
export type ThemeId = (typeof THEMES)[number];
export const DEFAULT_THEME: ThemeId = 'light';

export const TABS = ['day', 'todos', 'settings'] as const;
export type TabId = (typeof TABS)[number];
export const DEFAULT_TAB: TabId = 'day';

export const SETTING_KEYS = {
  theme: 'theme',
} as const;

export const META_KEYS = {
  categoriesSeeded: 'categoriesSeeded',
} as const;

export const DEFAULT_CATEGORY_COLOR = '#7c6cf0';

export const DEFAULT_TODO_PRIORITY: TodoPriority = 'important';

export const CLOCK_REFRESH_INTERVAL_MS = 60_000;

export const DATE_LOCALE = 'fr-FR';

/** Hours shown on the day timeline; widened automatically when an activity falls outside. */
export const DEFAULT_TIMELINE_RANGE: TimelineRange = { startHour: 7, endHour: 22 };
