import {
  assignLanes,
  layoutTimeline,
  timeToMinutes,
  type CalendarEventSlot,
  type LaneItem,
  type TimelineBlock,
  type TodoInstance,
} from '@todoapp/shared';
import { EVENT_MIN_DISPLAY_MINUTES } from '../../config/constants';

/** What a day column of the hour grid shows: timed to-dos and imported events, laid out together. */
export type GridItem =
  | (TimelineBlock<TodoInstance> & { kind: 'todo' })
  | (LaneItem & { kind: 'event'; slot: CalendarEventSlot });

export function buildGridItems(todos: readonly TodoInstance[], events: readonly CalendarEventSlot[]): GridItem[] {
  const todoItems: GridItem[] = layoutTimeline(todos).map((block) => ({ ...block, kind: 'todo' }));
  const eventItems: GridItem[] = events.flatMap((slot) => {
    if (slot.startTime === null || slot.endTime === null) return [];
    const startMinutes = timeToMinutes(slot.startTime);
    const endMinutes = Math.max(timeToMinutes(slot.endTime), startMinutes + EVENT_MIN_DISPLAY_MINUTES);
    return [{ kind: 'event', slot, startMinutes, endMinutes, lane: 0, laneCount: 1 }];
  });
  return assignLanes([...todoItems, ...eventItems]);
}

export const gridItemKey = (item: GridItem) => (item.kind === 'todo' ? item.todo.key : `event:${item.slot.event.id}`);
