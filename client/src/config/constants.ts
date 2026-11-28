import type { TimelineRange, TodoPriority } from '@todoapp/shared';

export const DB_NAME = 'todoapp';

export const THEMES = ['light', 'dark'] as const;
export type ThemeId = (typeof THEMES)[number];
export const DEFAULT_THEME: ThemeId = 'light';

export const TABS = ['day', 'week', 'month', 'year', 'todos', 'settings'] as const;
export type TabId = (typeof TABS)[number];
export const DEFAULT_TAB: TabId = 'day';
/** Tabs whose page uses the wide content area (several columns on desktop). */
export const WIDE_TABS: readonly TabId[] = ['day', 'week', 'month', 'year'];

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

/** Same value as the desktop breakpoint in CSS. */
export const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)';

/** To-dos listed in a month grid cell before "+N". */
export const MONTH_CELL_MAX_ITEMS = 3;

/** Drag and drop: dropped start times are rounded to this many minutes. */
export const DRAG_SNAP_MINUTES = 15;
/** Mouse: a drag starts after moving this far, so clicks still open the editor. */
export const DRAG_ACTIVATION_DISTANCE_PX = 5;
/** Touch: a drag starts after a long press, so scrolling still works. */
export const TOUCH_DRAG_DELAY_MS = 250;
export const TOUCH_DRAG_TOLERANCE_PX = 8;
