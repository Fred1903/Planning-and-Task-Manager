import { MINUTES_PER_HOUR, timeByMonth, type Todo } from '@todoapp/shared';
import { ChartLegend } from '../../components/charts/chart-legend';
import { ColumnChart } from '../../components/charts/column-chart';
import { niceTicks } from '../../components/charts/nice-ticks';
import { fr } from '../../i18n/fr';
import { formatDuration, formatMonthName, formatMonthShort } from '../../i18n/format';
import styles from './year-page.module.css';

/** Realized time over planned time, month by month. */
export function YearTimeChart({ todos, date }: { todos: readonly Todo[]; date: string }) {
  const months = timeByMonth(todos, date);
  const peak = Math.max(...months.map((month) => Math.max(month.plannedMinutes, month.realizedMinutes)));
  if (peak === 0) return null;
  const ticks = niceTicks(peak / MINUTES_PER_HOUR);

  return (
    <section className={styles.summary}>
      <h2 className={styles.summaryTitle}>{fr.calendar.year.timeChartTitle}</h2>
      <ChartLegend value={fr.review.columns.realized} track={fr.review.columns.planned} />
      <ColumnChart
        label={fr.calendar.year.timeChartTitle}
        ticks={ticks.map((tick) => tick * MINUTES_PER_HOUR)}
        formatTick={(minutes) => fr.review.hours(minutes / MINUTES_PER_HOUR)}
        columns={months.map((month) => ({
          key: month.monthStart,
          label: formatMonthShort(month.monthStart),
          value: month.realizedMinutes,
          track: month.plannedMinutes,
          tooltip: fr.calendar.year.monthTime(
            formatMonthName(month.monthStart),
            formatDuration(month.realizedMinutes),
            formatDuration(month.plannedMinutes),
          ),
        }))}
      />
    </section>
  );
}
