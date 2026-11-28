import { toPercent, weekRange, type WeeklyReview } from '@todoapp/shared';
import { ColumnChart } from '../../components/charts/column-chart';
import { ProgressBar } from '../../components/progress-bar';
import { REVIEW_CHART_WEEKS } from '../../config/constants';
import { fr } from '../../i18n/fr';
import { formatDayMonthShort, formatWeekTitle } from '../../i18n/format';
import styles from './review-history.module.css';
import sectionStyles from './week-review.module.css';

interface ReviewHistoryProps {
  reviews: readonly WeeklyReview[];
  currentWeekStart: string;
  today: string;
  onOpenWeek: (weekStart: string) => void;
}

const COMPLETION_TICKS = [0, 50, 100];

/** Frozen reviews of past weeks, most recent first, to follow regularity over time. */
export function ReviewHistory({ reviews, currentWeekStart, today, onOpenWeek }: ReviewHistoryProps) {
  const past = reviews.filter((review) => review.snapshot !== null && review.snapshot.weekEnd < today);
  const chartColumns = past
    .slice(0, REVIEW_CHART_WEEKS)
    .reverse()
    .flatMap((review) => {
      const totals = review.snapshot?.totals;
      if (!totals) return [];
      const percent = toPercent(totals.doneCount, totals.totalCount);
      const title = formatWeekTitle(weekRange(review.weekStart));
      return [{
        key: review.id,
        label: formatDayMonthShort(review.weekStart),
        value: percent,
        tooltip: fr.review.completionTooltip(title, totals.doneCount, totals.totalCount, percent),
      }];
    });

  return (
    <section className={sectionStyles.section}>
      <h3 className={sectionStyles.sectionTitle}>{fr.review.historyTitle}</h3>
      {past.length === 0 && <p className={sectionStyles.hint}>{fr.review.historyEmpty}</p>}
      {chartColumns.length > 1 && (
        <ColumnChart label={fr.review.completionChartTitle} columns={chartColumns} ticks={COMPLETION_TICKS} formatTick={(tick) => `${tick} %`} />
      )}
      <ul className={sectionStyles.plainList}>
        {past.map((review) => {
          const totals = review.snapshot?.totals;
          const percent = totals ? toPercent(totals.doneCount, totals.totalCount) : 0;
          const title = formatWeekTitle(weekRange(review.weekStart));
          return (
            <li key={review.id}>
              <button
                type="button"
                className={styles.week}
                aria-current={review.weekStart === currentWeekStart ? 'true' : undefined}
                onClick={() => onOpenWeek(review.weekStart)}
              >
                <span className={styles.title}>{title}</span>
                <ProgressBar percent={percent} label={`${title} ${percent} %`} />
                <span className={styles.value}>
                  {totals ? fr.calendar.completion(totals.doneCount, totals.totalCount) : ''} · {percent} %
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
