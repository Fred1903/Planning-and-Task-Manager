import type { ReviewInsight, ReviewRow, ReviewTotals } from '../types/review';

const FULL = 100;

const labelOf = ({ categoryId, rootName, subName, color }: ReviewRow) => ({ categoryId, rootName, subName, color });

/**
 * Factual statements about the week, derived only from its rows: goals reached or their
 * percentage, categories whose to-dos were all done, and the overall count.
 */
export function buildReviewInsights(rows: readonly ReviewRow[], totals: ReviewTotals): ReviewInsight[] {
  const insights: ReviewInsight[] = [];
  for (const row of rows) {
    if (row.goal !== null) {
      const type = row.goal.percent >= FULL ? 'goalReached' : 'goalProgress';
      insights.push({ type, label: labelOf(row), goal: row.goal });
    } else if (row.plannedCount > 0 && row.doneCount === row.plannedCount && row.categoryId !== null) {
      const sameRoot = rows.filter((other) => other.rootName === row.rootName);
      // A category containing a goal is judged by that goal, not by "everything done".
      const rootHasGoal = row.depth === 0 && sameRoot.some((other) => other.goal !== null);
      const parentAlsoAllDone =
        row.depth === 1 &&
        sameRoot.some((other) => other.depth === 0 && other.goal === null && other.plannedCount > 0 && other.doneCount === other.plannedCount && !sameRoot.some((sub) => sub.goal !== null));
      if (!rootHasGoal && !parentAlsoAllDone) {
        insights.push({ type: 'allDone', label: labelOf(row), count: row.doneCount });
      }
    }
  }
  if (totals.totalCount > 0) {
    insights.push({ type: 'tasksDone', done: totals.doneCount, total: totals.totalCount });
  }
  return insights;
}
