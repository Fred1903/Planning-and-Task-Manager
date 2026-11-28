import { useEffect, useState } from 'react';
import { toLocalDate } from '@todoapp/shared';
import { TODAY_REFRESH_INTERVAL_MS } from '../config/constants';

/** Today's local date (YYYY-MM-DD), refreshed so the app stays correct past midnight. */
export function useToday(): string {
  const [today, setToday] = useState(() => toLocalDate(new Date()));

  useEffect(() => {
    const refresh = () => setToday(toLocalDate(new Date()));
    const interval = setInterval(refresh, TODAY_REFRESH_INTERVAL_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return today;
}
