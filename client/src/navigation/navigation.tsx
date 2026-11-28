import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_TAB, type TabId } from '../config/constants';

interface Navigation {
  tab: TabId;
  /** Date the calendar views are centered on. null = today (also after midnight). */
  date: string | null;
  /** Opens a tab, optionally on a date (null = today). Keeps the current date when omitted. */
  goTo: (tab: TabId, date?: string | null) => void;
  setDate: (date: string | null) => void;
}

const NavigationContext = createContext<Navigation | null>(null);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<TabId>(DEFAULT_TAB);
  const [date, setDate] = useState<string | null>(null);

  const navigation = useMemo<Navigation>(
    () => ({
      tab,
      date,
      setDate,
      goTo: (nextTab, nextDate) => {
        setTab(nextTab);
        if (nextDate !== undefined) setDate(nextDate);
      },
    }),
    [tab, date],
  );

  return <NavigationContext.Provider value={navigation}>{children}</NavigationContext.Provider>;
}

export function useNavigation(): Navigation {
  const navigation = useContext(NavigationContext);
  if (navigation === null) {
    throw new Error('useNavigation must be used inside NavigationProvider');
  }
  return navigation;
}
