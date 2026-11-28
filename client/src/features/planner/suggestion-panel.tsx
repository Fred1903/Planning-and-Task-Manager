import { useEffect, useState } from 'react';
import { minutesToTime, timeToMinutes, type Category, type ScheduleProposal } from '@todoapp/shared';
import { Button } from '../../components/button';
import { CategoryBadge } from '../../components/category-badge';
import { usePlannerActions } from '../../hooks/use-planner';
import { fr } from '../../i18n/fr';
import { formatDuration, formatLongDate, formatShortDate } from '../../i18n/format';
import styles from './suggestion-panel.module.css';

interface SuggestionPanelProps {
  anchor: string;
  today: string;
  nowMinutes: number;
  categories: readonly Category[];
  onDone: (appliedCount: number) => void;
}

/** Proposed slots for the week: nothing is added until the user validates the selection. */
export function SuggestionPanel({ anchor, today, nowMinutes, categories, onDone }: SuggestionPanelProps) {
  const { proposeSchedule, applySuggestions } = usePlannerActions();
  const [proposal, setProposal] = useState<ScheduleProposal | null>(null);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  // Computed once per opening: later changes must not reshuffle what the user is reviewing.
  useEffect(() => {
    void proposeSchedule(anchor, today, nowMinutes).then((result) => {
      setProposal(result);
      setSelected(new Set(result.suggestions.map((suggestion) => suggestion.id)));
    });
  }, []);

  if (proposal === null) return null;

  const toggle = (id: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const chosen = proposal.suggestions.filter((suggestion) => selected.has(suggestion.id));
  const days = [...new Set(proposal.suggestions.map((suggestion) => suggestion.day))];

  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <Button variant="ghost" onClick={() => onDone(0)}>{fr.planner.backToWeek}</Button>
        <h2 className={styles.title}>{fr.planner.title}</h2>
      </div>
      <p className={styles.hint}>{proposal.suggestions.length === 0 ? fr.planner.nothing : fr.planner.intro}</p>
      {days.map((day) => (
        <div key={day} className={styles.day}>
          <h3 className={styles.dayTitle}>{formatLongDate(day)}</h3>
          <ul className={styles.list}>
            {proposal.suggestions.filter((suggestion) => suggestion.day === day).map((suggestion) => (
              <li key={suggestion.id}>
                <label className={styles.row} data-selected={selected.has(suggestion.id)}>
                  <input type="checkbox" checked={selected.has(suggestion.id)} onChange={() => toggle(suggestion.id)} />
                  <span className={styles.time}>
                    {fr.day.timeRange(suggestion.start, minutesToTime(timeToMinutes(suggestion.start) + suggestion.minutes))}
                  </span>
                  <span className={styles.name}>{suggestion.title}</span>
                  <CategoryBadge categoryId={suggestion.categoryId} categories={categories} />
                  <span className={styles.source}>{suggestion.source.kind === 'goal' ? fr.planner.fromGoal : fr.planner.fromTodo}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {proposal.unplaced.length > 0 && (
        <div className={styles.unplaced}>
          <h3 className={styles.dayTitle}>{fr.planner.unplacedTitle}</h3>
          <p className={styles.hint}>{fr.planner.unplacedHint}</p>
          <ul>
            {proposal.unplaced.map((item, index) => (
              <li key={index}>{fr.planner.unplacedItem(item.title, formatDuration(item.minutes), formatShortDate(item.deadline))}</li>
            ))}
          </ul>
        </div>
      )}
      {chosen.length > 0 && (
        <Button variant="primary" onClick={() => void applySuggestions(chosen).then(() => onDone(chosen.length))}>
          {fr.planner.apply(chosen.length)}
        </Button>
      )}
    </section>
  );
}
