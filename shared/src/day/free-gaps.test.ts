import { describe, expect, it } from 'vitest';
import { withFreeGaps } from './free-gaps';

const entry = (item: string, start: number, end: number) => ({ item, start, end });

describe('withFreeGaps', () => {
  it('sorts entries and inserts the free time between them', () => {
    const rows = withFreeGaps([entry('b', 600, 660), entry('a', 480, 540)], 15);
    expect(rows).toEqual([
      { kind: 'entry', entry: entry('a', 480, 540) },
      { kind: 'gap', minutes: 60 },
      { kind: 'entry', entry: entry('b', 600, 660) },
    ]);
  });

  it('leaves no gap for overlapping or nearly adjacent entries', () => {
    const rows = withFreeGaps([entry('long', 480, 720), entry('inside', 540, 600), entry('next', 730, 760)], 15);
    expect(rows.map((row) => row.kind)).toEqual(['entry', 'entry', 'entry']);
  });

  it('counts the gap from the latest end, not the previous entry', () => {
    const rows = withFreeGaps([entry('long', 480, 720), entry('inside', 540, 600), entry('later', 780, 800)], 15);
    expect(rows[2]).toEqual({ kind: 'gap', minutes: 60 });
  });

  it('handles an empty day', () => {
    expect(withFreeGaps([], 15)).toEqual([]);
  });
});
