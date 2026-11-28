export interface AgendaEntry<T> {
  /** Minutes since midnight. */
  start: number;
  end: number;
  item: T;
}

export type AgendaRow<T> = { kind: 'entry'; entry: AgendaEntry<T> } | { kind: 'gap'; minutes: number };

/**
 * Entries sorted by start time, with the free time between them as "gap" rows.
 * Overlapping entries leave no gap; gaps shorter than `minGapMinutes` are not shown.
 */
export function withFreeGaps<T>(entries: readonly AgendaEntry<T>[], minGapMinutes: number): AgendaRow<T>[] {
  const rows: AgendaRow<T>[] = [];
  let busyUntil: number | null = null;
  for (const entry of [...entries].sort((a, b) => a.start - b.start || a.end - b.end)) {
    if (busyUntil !== null && entry.start - busyUntil >= minGapMinutes) {
      rows.push({ kind: 'gap', minutes: entry.start - busyUntil });
    }
    rows.push({ kind: 'entry', entry });
    busyUntil = Math.max(busyUntil ?? entry.end, entry.end);
  }
  return rows;
}
