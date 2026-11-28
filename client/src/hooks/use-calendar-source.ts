import { useCallback, useEffect, useState } from 'react';
import { calendarSourceService, type CalendarSourceStatus } from '../services/calendar-source-service';

type SourceState =
  | { kind: 'loading' }
  | { kind: 'unreachable' }
  | { kind: 'ready'; status: CalendarSourceStatus };

/** Status of the calendar connection, asked to the server (which alone knows the secret address). */
export function useCalendarSource() {
  const [state, setState] = useState<SourceState>({ kind: 'loading' });
  const [isBusy, setIsBusy] = useState(false);

  const run = useCallback(async (action: () => Promise<CalendarSourceStatus>): Promise<boolean> => {
    setIsBusy(true);
    try {
      setState({ kind: 'ready', status: await action() });
      return true;
    } catch {
      return false;
    } finally {
      setIsBusy(false);
    }
  }, []);

  useEffect(() => {
    void calendarSourceService.getStatus().then(
      (status) => setState({ kind: 'ready', status }),
      () => setState({ kind: 'unreachable' }),
    );
  }, []);

  return {
    state,
    isBusy,
    connect: (url: string | null) => run(() => calendarSourceService.connect(url)),
    refresh: () => run(calendarSourceService.refresh),
  };
}
