import { useCallback, useEffect, useState } from 'react';
import type { CalendarSourceStatus } from '@todoapp/shared';
import { calendarSourceService, type CalendarSourceFields } from '../services/calendar-source-service';
import { AuthRequiredError } from '../services/server-api';

type SourcesState =
  | { kind: 'loading' }
  | { kind: 'unreachable' }
  | { kind: 'authRequired' }
  | { kind: 'ready'; calendars: CalendarSourceStatus[] };

/** Connected calendars, asked to the server (which alone knows the secret addresses). */
export function useCalendarSources() {
  const [state, setState] = useState<SourcesState>({ kind: 'loading' });
  const [isBusy, setIsBusy] = useState(false);

  const run = useCallback(async (action: () => Promise<CalendarSourceStatus[]>): Promise<boolean> => {
    setIsBusy(true);
    try {
      setState({ kind: 'ready', calendars: await action() });
      return true;
    } catch {
      return false;
    } finally {
      setIsBusy(false);
    }
  }, []);

  useEffect(() => {
    void calendarSourceService.list().then(
      (calendars) => setState({ kind: 'ready', calendars }),
      (error: unknown) => setState({ kind: error instanceof AuthRequiredError ? 'authRequired' : 'unreachable' }),
    );
  }, []);

  return {
    state,
    isBusy,
    add: (fields: Required<CalendarSourceFields>) => run(() => calendarSourceService.add(fields)),
    update: (id: string, fields: CalendarSourceFields) => run(() => calendarSourceService.update(id, fields)),
    remove: (id: string) => run(() => calendarSourceService.remove(id)),
    refresh: () => run(calendarSourceService.refresh),
  };
}
