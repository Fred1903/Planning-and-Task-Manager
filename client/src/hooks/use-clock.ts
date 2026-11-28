import { useEffect, useState } from 'react';
import { toLocalDate } from '@todoapp/shared';
import { CLOCK_REFRESH_INTERVAL_MS } from '../config/constants';

/** Current time, refreshed every minute and when the app comes back to the foreground. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const refresh = () => setNow(new Date());
    const interval = setInterval(refresh, CLOCK_REFRESH_INTERVAL_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return now;
}

/** Today's local date (YYYY-MM-DD), stays correct past midnight. */
export function useToday(): string {
  return toLocalDate(useNow());
}
