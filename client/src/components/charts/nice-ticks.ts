const STEPS = [1, 2, 5] as const;
const DECIMAL_BASE = 10;
const MAX_TICK_COUNT = 4;

/** Round axis values from 0 covering `max` (e.g. 7.3 → [0, 2, 4, 6, 8]), at most 5 ticks. */
export function niceTicks(max: number): number[] {
  if (max <= 0) return [0, 1];
  const magnitude = DECIMAL_BASE ** Math.floor(Math.log10(max / MAX_TICK_COUNT));
  const step =
    STEPS.map((factor) => factor * magnitude).find((candidate) => max / candidate <= MAX_TICK_COUNT) ??
    DECIMAL_BASE * magnitude;
  const count = Math.ceil(max / step);
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}
