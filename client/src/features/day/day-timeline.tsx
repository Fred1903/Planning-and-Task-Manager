import {
  getCategoryPath,
  getTimelineRange,
  layoutTimeline,
  minutesToTime,
  MINUTES_PER_HOUR,
  type Category,
  type Todo,
} from '@todoapp/shared';
import { DEFAULT_TIMELINE_RANGE } from '../../config/constants';
import { fr } from '../../i18n/fr';
import styles from './day-timeline.module.css';

interface DayTimelineProps {
  dayTodos: readonly Todo[];
  categories: readonly Category[];
  /** Current minute of the day when the shown day is today, otherwise null. */
  nowMinutes: number | null;
  onSelect: (todoId: string) => void;
}

/** Vertical hour grid with the day's timed to-dos as blocks. Positions are in hours from the top. */
export function DayTimeline({ dayTodos, categories, nowMinutes, onSelect }: DayTimelineProps) {
  const blocks = layoutTimeline(dayTodos);
  const { startHour, endHour } = getTimelineRange(blocks, DEFAULT_TIMELINE_RANGE);
  const hours = Array.from({ length: endHour - startHour }, (_, index) => startHour + index);
  const toOffset = (minutes: number) => minutes / MINUTES_PER_HOUR - startHour;
  const showNow = nowMinutes !== null && toOffset(nowMinutes) >= 0 && toOffset(nowMinutes) <= hours.length;

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{fr.day.timelineTitle}</h2>
      {blocks.length === 0 && <p className={styles.hint}>{fr.day.timelineHint}</p>}
      <div className={styles.timeline} style={{ '--hour-count': hours.length }}>
        {hours.map((hour) => (
          <div key={hour} className={styles.hour} style={{ '--offset': hour - startHour }}>
            <span className={styles.hourLabel}>{minutesToTime(hour * MINUTES_PER_HOUR)}</span>
          </div>
        ))}
        <div className={styles.blocks}>
          {blocks.map(({ todo, startMinutes, endMinutes, lane, laneCount }) => {
            const path = getCategoryPath(todo.categoryId, categories);
            return (
              <button
                key={todo.id}
                type="button"
                className={styles.block}
                data-done={todo.completedAt !== null}
                data-priority={todo.priority}
                onClick={() => onSelect(todo.id)}
                style={{
                  '--top': toOffset(startMinutes),
                  '--height': (endMinutes - startMinutes) / MINUTES_PER_HOUR,
                  '--lane': lane,
                  '--lane-count': laneCount,
                  '--category-color': path ? (path.sub ?? path.root).color : undefined,
                }}
              >
                <span className={styles.blockTime}>
                  {fr.day.timeRange(minutesToTime(startMinutes), minutesToTime(endMinutes))}
                </span>
                <span className={styles.blockTitle}>{todo.title}</span>
              </button>
            );
          })}
          {showNow && <div className={styles.now} style={{ '--top': toOffset(nowMinutes) }} aria-hidden />}
        </div>
      </div>
    </section>
  );
}
