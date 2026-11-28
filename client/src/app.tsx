import { useState } from 'react';
import { AppShell } from './components/app-shell';
import { ADD_BUTTON_TABS, WIDE_TABS } from './config/constants';
import { AddSheet } from './features/add/add-sheet';
import { CalendarDndProvider } from './features/calendar/dnd/calendar-dnd-provider';
import { DayPage } from './features/day/day-page';
import { MonthPage } from './features/month/month-page';
import { SettingsPage } from './features/settings/settings-page';
import { TodoPage } from './features/todos/todo-page';
import { WeekPage } from './features/week/week-page';
import { YearPage } from './features/year/year-page';
import { useAppBootstrap } from './hooks/use-app-bootstrap';
import { useToday } from './hooks/use-clock';
import { NavigationProvider, useNavigation } from './navigation/navigation';

function CurrentPage() {
  const { tab, date, goTo } = useNavigation();
  const today = useToday();
  const [adding, setAdding] = useState(false);

  return (
    <AppShell activeTab={tab} onTabChange={(nextTab) => goTo(nextTab)} wide={WIDE_TABS.includes(tab)}
      onAdd={ADD_BUTTON_TABS.includes(tab) ? () => setAdding(true) : null}
    >
      {tab === 'day' && <DayPage />}
      {tab === 'week' && <WeekPage />}
      {tab === 'month' && <MonthPage />}
      {tab === 'year' && <YearPage />}
      {tab === 'todos' && <TodoPage />}
      {tab === 'settings' && <SettingsPage />}
      {adding && <AddSheet date={tab === 'todos' ? null : (date ?? today)} onClose={() => setAdding(false)} />}
    </AppShell>
  );
}

export function App() {
  useAppBootstrap();

  return (
    <NavigationProvider>
      <CalendarDndProvider>
        <CurrentPage />
      </CalendarDndProvider>
    </NavigationProvider>
  );
}
