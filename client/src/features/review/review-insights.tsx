import type { ReviewInsight } from '@todoapp/shared';
import { fr } from '../../i18n/fr';
import { reviewLabel } from '../../i18n/labels';
import styles from './week-review.module.css';

function sentence(insight: ReviewInsight): string {
  switch (insight.type) {
    case 'goalReached':
      return fr.review.insight.goalReached(reviewLabel(insight.label));
    case 'goalProgress':
      return fr.review.insight.goalProgress(reviewLabel(insight.label), insight.goal.percent);
    case 'allDone':
      return fr.review.insight.allDone(reviewLabel(insight.label), insight.count);
    case 'tasksDone':
      return fr.review.insight.tasksDone(insight.done, insight.total);
  }
}

/** Short factual sentences built from the week's own data. */
export function ReviewInsights({ insights }: { insights: readonly ReviewInsight[] }) {
  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>{fr.review.insightsTitle}</h3>
      <ul className={styles.plainList}>
        {insights.map((insight, index) => (
          <li key={index}>{sentence(insight)}</li>
        ))}
      </ul>
    </section>
  );
}
