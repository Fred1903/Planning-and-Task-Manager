import { useEffect } from 'react';
import type { DateRange } from '@todoapp/shared';
import { Button } from '../../components/button';
import { useCategories } from '../../hooks/use-categories';
import { useLiveWeekReview, useReviewActions, useReviews } from '../../hooks/use-reviews';
import { fr } from '../../i18n/fr';
import { CarryOverList } from './carry-over-list';
import { ReviewCategoryTable } from './review-category-table';
import { ReviewHistory } from './review-history';
import { ReviewInsights } from './review-insights';
import { ReviewSummary } from './review-summary';
import { ReviewTimeChart } from './review-time-chart';
import styles from './week-review.module.css';

interface WeekReviewProps {
  week: DateRange;
  today: string;
  onClose: () => void;
  onOpenWeek: (weekStart: string) => void;
}

/**
 * "Bilan de la semaine". A finished week shows its frozen snapshot (saved automatically);
 * the current week shows a live review computed from today's data.
 */
export function WeekReview({ week, today, onClose, onOpenWeek }: WeekReviewProps) {
  const reviews = useReviews();
  const live = useLiveWeekReview(week.start);
  const categories = useCategories();
  const { saveSnapshot } = useReviewActions();
  const stored = reviews?.find((review) => review.weekStart === week.start);
  const isOver = week.end < today;

  useEffect(() => {
    if (isOver && reviews !== undefined && !stored?.snapshot) {
      void saveSnapshot(week.start);
    }
  }, [isOver, reviews, stored, saveSnapshot, week.start]);

  const data = isOver && stored?.snapshot ? stored.snapshot : live;
  if (data === undefined || reviews === undefined || categories === undefined) {
    return null;
  }

  return (
    <div className={styles.review}>
      <div className={styles.header}>
        <Button variant="ghost" onClick={onClose}>{fr.review.backToWeek}</Button>
        <h2 className={styles.title}>{fr.review.title}</h2>
      </div>
      <div className={styles.status}>
        <span>{isOver ? (stored?.snapshot ? fr.review.savedStatus : fr.review.notSavedStatus) : fr.review.liveStatus}</span>
        {isOver && (
          <Button variant="secondary" title={fr.review.refreshHint} onClick={() => void saveSnapshot(week.start)}>
            {fr.review.refresh}
          </Button>
        )}
      </div>
      {data.totals.totalCount === 0 ? (
        <p className={styles.empty}>{fr.review.nothingThisWeek}</p>
      ) : (
        <>
          <ReviewInsights insights={data.insights} />
          <ReviewSummary totals={data.totals} postponedCount={stored?.postponedCount ?? 0} prayers={data.prayers} />
          <ReviewTimeChart rows={data.rows} />
          <ReviewCategoryTable rows={data.rows} />
        </>
      )}
      <CarryOverList week={week} categories={categories} />
      <ReviewHistory reviews={reviews} currentWeekStart={week.start} today={today} onOpenWeek={onOpenWeek} />
    </div>
  );
}
