import { MINUTES_PER_DAY, MINUTES_PER_HOUR } from '../config/constants';
import { timeToMinutes } from '../dates/time-of-day';
import type { Todo } from '../types/todo';
import { getSlotMinutes } from './day-plan';

export interface TimelineBlock<T extends Todo = Todo> {
  todo: T;
  startMinutes: number;
  endMinutes: number;
  /** Column of the block among overlapping blocks (0-based). */
  lane: number;
  /** Number of columns in the block's overlap cluster. */
  laneCount: number;
}

export interface TimelineRange {
  startHour: number;
  endHour: number;
}

/** Places timed to-dos on the timeline (see assignLanes). */
export function layoutTimeline<T extends Todo>(dayTodos: readonly T[]): TimelineBlock<T>[] {
  return assignLanes(
    dayTodos.flatMap((todo): TimelineBlock<T>[] => {
      if (todo.scheduledStart === null) return [];
      const startMinutes = timeToMinutes(todo.scheduledStart);
      const endMinutes = Math.min(startMinutes + getSlotMinutes(todo), MINUTES_PER_DAY);
      return [{ todo, startMinutes, endMinutes, lane: 0, laneCount: 1 }];
    }),
  );
}

/** Anything placed on the hour grid. */
export interface LaneItem {
  startMinutes: number;
  endMinutes: number;
  lane: number;
  laneCount: number;
}

/**
 * Sorts items by time and gives each a lane: overlapping items share the width side by side,
 * each cluster of transitively overlapping items getting as many lanes as it needs.
 * The given items are updated in place.
 */
export function assignLanes<T extends LaneItem>(items: readonly T[]): T[] {
  const blocks = [...items].sort((a, b) => a.startMinutes - b.startMinutes || b.endMinutes - a.endMinutes);

  let cluster: T[] = [];
  let laneEnds: number[] = [];
  let clusterEnd = -1;

  const closeCluster = () => {
    for (const block of cluster) block.laneCount = laneEnds.length;
    cluster = [];
    laneEnds = [];
  };

  for (const block of blocks) {
    if (block.startMinutes >= clusterEnd) closeCluster();
    const freeLane = laneEnds.findIndex((end) => end <= block.startMinutes);
    block.lane = freeLane === -1 ? laneEnds.length : freeLane;
    laneEnds[block.lane] = block.endMinutes;
    cluster.push(block);
    clusterEnd = Math.max(clusterEnd, block.endMinutes);
  }
  closeCluster();

  return blocks;
}

/**
 * The default visible range, widened to whole hours so every block fits,
 * and every extra point in time (e.g. prayer times, in minutes) is visible.
 */
export function getTimelineRange(
  blocks: readonly LaneItem[],
  defaultRange: TimelineRange,
  extraMinutes: readonly number[] = [],
): TimelineRange {
  const starts = [
    ...blocks.map((block) => Math.floor(block.startMinutes / MINUTES_PER_HOUR)),
    ...extraMinutes.map((minutes) => Math.floor(minutes / MINUTES_PER_HOUR)),
  ];
  const ends = [
    ...blocks.map((block) => Math.ceil(block.endMinutes / MINUTES_PER_HOUR)),
    ...extraMinutes.map((minutes) => Math.floor(minutes / MINUTES_PER_HOUR) + 1),
  ];
  return {
    startHour: Math.min(defaultRange.startHour, ...starts),
    endHour: Math.max(defaultRange.endHour, ...ends),
  };
}
