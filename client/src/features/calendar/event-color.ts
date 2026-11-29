import type { CSSProperties } from 'react';
import type { CalendarEvent } from '@todoapp/shared';

/** Paints an imported event with its calendar's color (user data), through the event color tokens. */
export function eventColorStyle(event: CalendarEvent): CSSProperties {
  if (event.color === undefined) return {};
  return {
    '--color-external': event.color,
    '--color-external-surface': `color-mix(in srgb, ${event.color} 16%, var(--color-surface))`,
  };
}
