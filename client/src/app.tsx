import { AppShell } from './components/app-shell';
import { WIDE_TABS } from './config/constants';
import { CalendarDndProvider } from './features/calendar/dnd/calendar-dnd-provider';
import { DayPage } from './features/day/day-page';
import { MonthPage } from './features/month/month-page';
import { SettingsPage } from './features/settings/settings-page';
import { TodoPage } from './features/todos/todo-page';
import { WeekPage } from './features/week/week-page';
import { YearPage } from './features/year/year-page';
import { useAppBootstrap } from './hooks/use-app-bootstrap';
import { NavigationProvider, useNavigation } from './navigation/navigation';

function CurrentPage() {
  const { tab, goTo } = useNavigation();

  return (
    <AppShell activeTab={tab} onTabChange={(nextTab) => goTo(nextTab)} wide={WIDE_TABS.includes(tab)}>
      {tab === 'day' && <DayPage />}
      {tab === 'week' && <WeekPage />}
      {tab === 'month' && <MonthPage />}
      {tab === 'year' && <YearPage />}
      {tab === 'todos' && <TodoPage />}
      {tab === 'settings' && <SettingsPage />}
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
