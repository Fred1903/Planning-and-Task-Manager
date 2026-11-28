import {
  addMonthsToLocalDate,
  monthRange,
  plannedMinutesByRootCategory,
  yearRange,
  type TodoInstance,
} from '@todoapp/shared';
import { PeriodNavigator } from '../../components/period-navigator';
import { useCategories } from '../../hooks/use-categories';
import { useToday } from '../../hooks/use-clock';
import { useCalendarEventSlots } from '../../hooks/use-calendar-events';
import { useTodoInstances } from '../../hooks/use-todos';
import { fr } from '../../i18n/fr';
import { formatYear } from '../../i18n/format';
import { useNavigation } from '../../navigation/navigation';
import { CategoryMinutesBar } from '../calendar/category-minutes-bar';
import { MiniMonth } from './mini-month';
import { YearTimeChart } from './year-time-chart';
import styles from './year-page.module.css';

const MONTHS_PER_YEAR = 12;

/** Days with a fixed obligation or a deadline: what must not be missed. */
function importantDays(instances: readonly TodoInstance[]): Set<string> {
  const days = new Set<string>();
  for (const instance of instances) {
    if (instance.dueDate !== null) days.add(instance.dueDate);
    if (instance.priority === 'mandatory' && instance.scheduledDate !== null) days.add(instance.scheduledDate);
  }
  return days;
}

export function YearPage() {
  const today = useToday();
  const navigation = useNavigation();
  const anchor = navigation.date ?? today;
  const year = yearRange(anchor);
  const instances = useTodoInstances(year);
  const events = useCalendarEventSlots(year);
  const categories = useCategories();

  if (instances === undefined || categories === undefined) {
    return null;
  }

  const important = importantDays(instances);
  const busyDays = new Set([
    ...instances.flatMap((instance) => instance.scheduledDate ?? instance.dueDate ?? []),
    ...events.keys(),
  ]);
  const months = Array.from({ length: MONTHS_PER_YEAR }, (_, index) => monthRange(addMonthsToLocalDate(year.start, index)));
  const isCurrentYear = today >= year.start && today <= year.end;

  return (
    <div className={styles.page}>
      <PeriodNavigator
        title={formatYear(year.start)}
        previousLabel={fr.calendar.year.previous}
        nextLabel={fr.calendar.year.next}
        onPrevious={() => navigation.setDate(addMonthsToLocalDate(year.start, -MONTHS_PER_YEAR))}
        onNext={() => navigation.setDate(addMonthsToLocalDate(year.start, MONTHS_PER_YEAR))}
        current={isCurrentYear ? undefined : { label: fr.calendar.year.current, onClick: () => navigation.setDate(null) }}
      />
      <section className={styles.summary}>
        <h2 className={styles.summaryTitle}>{fr.calendar.year.plannedTime}</h2>
        <CategoryMinutesBar minutes={plannedMinutesByRootCategory(instances, categories)} categories={categories} withLegend />
        <p className={styles.legend}>
          <span className={styles.legendMark} aria-hidden /> {fr.calendar.year.legend}
        </p>
      </section>
      <YearTimeChart todos={instances} date={year.start} />
      <div className={styles.months}>
        {months.map((month) => (
          <MiniMonth
            key={month.start}
            month={month}
            instances={instances.filter((instance) => {
              const day = instance.scheduledDate ?? instance.dueDate;
              return day !== null && day >= month.start && day <= month.end;
            })}
            categories={categories}
            today={today}
            importantDays={important}
            busyDays={busyDays}
            onOpenMonth={() => navigation.goTo('month', month.start)}
            onOpenDay={(day) => navigation.goTo('day', day === today ? null : day)}
          />
        ))}
      </div>
    </div>
  );
}
