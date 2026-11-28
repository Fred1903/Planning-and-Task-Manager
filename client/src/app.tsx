import { useState } from 'react';
import { AppShell } from './components/app-shell';
import { DEFAULT_TAB, type TabId } from './config/constants';
import { DayPage } from './features/day/day-page';
import { SettingsPage } from './features/settings/settings-page';
import { TodoPage } from './features/todos/todo-page';
import { useAppBootstrap } from './hooks/use-app-bootstrap';

export function App() {
  useAppBootstrap();
  const [activeTab, setActiveTab] = useState<TabId>(DEFAULT_TAB);

  return (
    <AppShell activeTab={activeTab} onTabChange={setActiveTab} wide={activeTab === 'day'}>
      {activeTab === 'day' && <DayPage />}
      {activeTab === 'todos' && <TodoPage />}
      {activeTab === 'settings' && <SettingsPage />}
    </AppShell>
  );
}
