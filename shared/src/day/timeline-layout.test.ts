import { describe, expect, it } from 'vitest';
import { makeTodo } from '../todos/test-fixtures';
import { getTimelineRange, layoutTimeline } from './timeline-layout';

const DAY = '2026-03-10';
const timed = (id: string, start: string, minutes: number | null) =>
  makeTodo({ id, scheduledDate: DAY, scheduledStart: start, estimatedMinutes: minutes });

const lanesOf = (blocks: ReturnType<typeof layoutTimeline>) =>
  Object.fromEntries(blocks.map((block) => [block.todo.id, [block.lane, block.laneCount]]));

describe('layoutTimeline', () => {
  it('ignores untimed to-dos and uses the default slot length', () => {
    const blocks = layoutTimeline([timed('a', '09:00', null), makeTodo({ id: 'untimed', scheduledDate: DAY })]);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toMatchObject({ startMinutes: 540, endMinutes: 570 });
  });

  it('keeps non-overlapping blocks full width, including back-to-back ones', () => {
    const blocks = layoutTimeline([timed('a', '09:00', 60), timed('b', '10:00', 60)]);
    expect(lanesOf(blocks)).toEqual({ a: [0, 1], b: [0, 1] });
  });

  it('splits overlapping blocks into lanes per cluster', () => {
    const blocks = layoutTimeline([
      timed('long', '09:00', 180),
      timed('mid', '10:00', 30),
      timed('later', '11:00', 30),
      timed('alone', '14:00', 60),
    ]);
    expect(lanesOf(blocks)).toEqual({
      long: [0, 2],
      mid: [1, 2],
      later: [1, 2],
      alone: [0, 1],
    });
  });

  it('clamps blocks at midnight', () => {
    expect(layoutTimeline([timed('late', '23:30', 30)])[0]?.endMinutes).toBe(1440);
  });
});

describe('getTimelineRange', () => {
  it('widens the default range to whole hours around every block', () => {
    const blocks = layoutTimeline([timed('early', '05:30', 30), timed('late', '22:15', 60)]);
    expect(getTimelineRange(blocks, { startHour: 7, endHour: 22 })).toEqual({ startHour: 5, endHour: 24 });
    expect(getTimelineRange([], { startHour: 7, endHour: 22 })).toEqual({ startHour: 7, endHour: 22 });
  });

  it('also includes extra points in time, such as prayer times', () => {
    expect(getTimelineRange([], { startHour: 7, endHour: 22 }, [5 * 60 + 40, 22 * 60 + 50])).toEqual({ startHour: 5, endHour: 23 });
  });
});
