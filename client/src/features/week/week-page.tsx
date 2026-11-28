import { useState } from 'react';
import {
  addDaysToLocalDate,
  compareDayTodos,
  DAYS_PER_WEEK,
  eachDay,
  getTodosForDay,
  minutesSinceMidnight,
  toLocalDate,
  weekRange,
} from '@todoapp/shared';
import { Button } from '../../components/button';
import { PeriodNavigator } from '../../components/period-navigator';
import { SegmentedControl } from '../../components/segmented-control';
import { DESKTOP_MEDIA_QUERY } from '../../config/constants';
import { useCategories } from '../../hooks/use-categories';
import { useNow } from '../../hooks/use-clock';
import { useMediaQuery } from '../../hooks/use-media-query';
import { useCalendarEventSlots } from '../../hooks/use-calendar-events';
import { countSchedule, usePrayerSchedule } from '../../hooks/use-prayers';
import { useTodoInstances } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { formatWeekTitle } from '../../i18n/format';
import { useNavigation } from '../../navigation/navigation';
import { PeriodProgress } from '../calendar/period-progress';
import { TodoDialog } from '../calendar/todo-dialog';
import { UnplannedPanel } from '../calendar/unplanned-panel';
import { GoalProgressList } from '../goals/goal-progress-list';
import { SuggestionPanel } from '../planner/suggestion-panel';
import { WeekReview } from '../review/week-review';
import { WeekAgenda } from './week-agenda';
import { WeekGrid } from './week-grid';
import styles from './week-page.module.css';

const VIEWS = ['calendar', 'review'] as const;

export function WeekPage() {
  const now = useNow();
  const today = toLocalDate(now);
  const navigation = useNavigation();
  const anchor = navigation.date ?? today;
  const range = weekRange(anchor);
  const instances = useTodoInstances(range);
  const categories = useCategories();
  const prayers = usePrayerSchedule(range);
  const events = useCalendarEventSlots(range);
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [mode, setMode] = useState<'calendar' | 'review' | 'plan'>('calendar');
  const [appliedCount, setAppliedCount] = useState(0);

  if (instances === undefined || categories === undefined) {
    return null;
  }

  const days = eachDay(range).map((day) => ({ day, todos: getTodosForDay(instances, day).sort(compareDayTodos) }));
  const weekTodos = days.flatMap((day) => day.todos);
  const isCurrentWeek = today >= range.start && today <= range.end;
  const editingInstance = weekTodos.find((instance) => instance.key === editingKey);
  const openDay = (day: string) => navigation.goTo('day', day === today ? null : day);
  const calendarProps = { days, categories, today, prayers, events, onSelect: setEditingKey, onOpenDay: openDay };
  const prayerCount = countSchedule(prayers);

  return (
    <div className={styles.page}>
      <PeriodNavigator
        eyebrow={fr.calendar.week.eyebrow}
        title={formatWeekTitle(range)}
        previousLabel={fr.calendar.week.previous}
        nextLabel={fr.calendar.week.next}
        onPrevious={() => navigation.setDate(addDaysToLocalDate(anchor, -DAYS_PER_WEEK))}
        onNext={() => navigation.setDate(addDaysToLocalDate(anchor, DAYS_PER_WEEK))}
        current={isCurrentWeek ? undefined : { label: fr.calendar.week.current, onClick: () => navigation.setDate(null) }}
      />
      {mode !== 'plan' && (
        <div className={styles.toolbar}>
          <SegmentedControl label={fr.calendar.week.viewLabel} options={VIEWS} labels={fr.calendar.week.viewLabels} value={mode} onChange={setMode} />
          {mode === 'calendar' && (
            <Button variant="secondary" className={styles.planButton} onClick={() => setMode('plan')}>
              {fr.planner.open}
            </Button>
          )}
        </div>
      )}
      {mode === 'plan' && (
        <SuggestionPanel
          anchor={anchor}
          today={today}
          nowMinutes={minutesSinceMidnight(now)}
          categories={categories}
          onDone={(count) => {
            setAppliedCount(count);
            setMode('calendar');
          }}
        />
      )}
      {mode === 'review' && (
        <WeekReview
          week={range}
          today={today}
          onClose={() => setMode('calendar')}
          onOpenWeek={(weekStart) => navigation.setDate(weekStart)}
        />
      )}
      {mode === 'calendar' && (
        <>
          <div className={styles.summary}>
            <PeriodProgress
              todos={weekTodos}
              describe={fr.calendar.week.progress}
              emptyText={fr.calendar.week.nothingPlanned}
              label={fr.calendar.week.progressLabel}
            />
            {prayerCount.total > 0 && (
              <span className={styles.prayers}>{fr.prayers.weekCount(prayerCount.done, prayerCount.total)}</span>
            )}
          </div>
          {appliedCount > 0 && <p className={styles.applied} role="status">{fr.planner.applied(appliedCount)}</p>}
          <GoalProgressList period="week" range={range} instances={weekTodos} categories={categories} />
        </>
      )}
      {mode !== 'calendar' ? null : isDesktop ? (
        <div className={styles.desktop}>
          <WeekGrid {...calendarProps} nowMinutes={minutesSinceMidnight(now)} />
          <UnplannedPanel categories={categories} />
        </div>
      ) : (
        <WeekAgenda {...calendarProps} />
      )}
      {editingInstance && <TodoDialog instance={editingInstance} onClose={() => setEditingKey(null)} />}
    </div>
  );
}
