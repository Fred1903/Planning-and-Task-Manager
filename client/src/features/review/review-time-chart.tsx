import { MINUTES_PER_HOUR, type ReviewRow } from '@todoapp/shared';
import { ChartLegend } from '../../components/charts/chart-legend';
import { niceTicks } from '../../components/charts/nice-ticks';
import { fr } from '../../i18n/fr';
import { formatDuration } from '../../i18n/format';
import { reviewLabel } from '../../i18n/labels';
import sectionStyles from './week-review.module.css';
import styles from './review-time-chart.module.css';

/** Realized time over planned time per top-level category, on one shared hour scale. */
export function ReviewTimeChart({ rows }: { rows: readonly ReviewRow[] }) {
  const shown = rows.filter((row) => row.depth === 0 && (row.plannedMinutes > 0 || row.realizedMinutes > 0));
  if (shown.length === 0) return null;
  const ticks = niceTicks(Math.max(...shown.map((row) => Math.max(row.plannedMinutes, row.realizedMinutes))) / MINUTES_PER_HOUR);
  const maxMinutes = (ticks[ticks.length - 1] ?? 1) * MINUTES_PER_HOUR;
  const width = (minutes: number) => `${Math.min(100, (minutes / maxMinutes) * 100)}%`;

  return (
    <section className={sectionStyles.section}>
      <h3 className={sectionStyles.sectionTitle}>{fr.review.timeChartTitle}</h3>
      <ChartLegend value={fr.review.columns.realized} track={fr.review.columns.planned} />
      <ul className={styles.rows}>
        {shown.map((row) => {
          const label = reviewLabel(row);
          const summary = fr.review.timeOf(formatDuration(row.realizedMinutes), formatDuration(row.plannedMinutes));
          return (
            <li
              key={row.categoryId ?? 'none'}
              className={styles.row}
              tabIndex={0}
              aria-label={`${label} : ${summary}`}
              style={{ '--category-color': row.color ?? undefined }}
            >
              <span className={styles.label}>{label}</span>
              <span className={styles.bar}>
                <span className={styles.track} style={{ width: width(row.plannedMinutes) }} />
                <span className={styles.value} style={{ width: width(row.realizedMinutes) }} />
              </span>
              <span className={styles.amount}>{summary}</span>
            </li>
          );
        })}
      </ul>
      <div className={styles.scale} aria-hidden>
        {ticks.map((tick) => (
          <span key={tick} style={{ left: width(tick * MINUTES_PER_HOUR) }}>
            {fr.review.hours(tick)}
          </span>
        ))}
      </div>
    </section>
  );
}
