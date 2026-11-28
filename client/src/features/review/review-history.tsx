import { toPercent, weekRange, type WeeklyReview } from '@todoapp/shared';
import { ProgressBar } from '../../components/progress-bar';
import { fr } from '../../i18n/fr';
import { formatWeekTitle } from '../../i18n/format';
import styles from './review-history.module.css';
import sectionStyles from './week-review.module.css';

interface ReviewHistoryProps {
  reviews: readonly WeeklyReview[];
  currentWeekStart: string;
  today: string;
  onOpenWeek: (weekStart: string) => void;
}

/** Frozen reviews of past weeks, most recent first, to follow regularity over time. */
export function ReviewHistory({ reviews, currentWeekStart, today, onOpenWeek }: ReviewHistoryProps) {
  const past = reviews.filter((review) => review.snapshot !== null && review.snapshot.weekEnd < today);

  return (
    <section className={sectionStyles.section}>
      <h3 className={sectionStyles.sectionTitle}>{fr.review.historyTitle}</h3>
      {past.length === 0 && <p className={sectionStyles.hint}>{fr.review.historyEmpty}</p>}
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
