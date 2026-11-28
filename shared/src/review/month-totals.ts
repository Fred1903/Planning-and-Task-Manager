import { addMonthsToLocalDate, yearRange } from '../calendar/calendar-range';
import { dayOf, sumTime, type TimeTotals } from '../goals/time-accounting';
import type { Todo } from '../types/todo';

const MONTHS_PER_YEAR = 12;

export interface MonthTotals extends TimeTotals {
  /** First day of the month (YYYY-MM-01). */
  monthStart: string;
}

/** Planned and realized time of each month of the year containing `date`, January first. */
export function timeByMonth(todos: readonly Todo[], date: string): MonthTotals[] {
  const { start } = yearRange(date);
  return Array.from({ length: MONTHS_PER_YEAR }, (_, index) => {
    const monthStart = addMonthsToLocalDate(start, index);
    const prefix = monthStart.slice(0, 'YYYY-MM'.length);
    const inMonth = todos.filter((todo) => todo.deletedAt === null && dayOf(todo)?.startsWith(prefix) === true);
    return { monthStart, ...sumTime(inMonth) };
  });
}
