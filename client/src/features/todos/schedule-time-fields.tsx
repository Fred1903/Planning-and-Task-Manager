import { minutesToTime, timeToMinutes } from '@todoapp/shared';
import { DurationInput } from '../../components/duration-input';
import { fr } from '../../i18n/fr';

interface ScheduleTimeFieldsProps {
  /** "HH:mm" or '' when the to-do has no start time. */
  start: string;
  onStartChange: (start: string) => void;
  minutes: number | null;
  onMinutesChange: (minutes: number | null) => void;
}

/**
 * Start time, end time and duration. End and duration stay in sync: picking 09:00 → 17:30
 * sets 8 h 30, changing the duration moves the end. Without a start, only the duration (estimate) is shown.
 */
export function ScheduleTimeFields({ start, onStartChange, minutes, onMinutesChange }: ScheduleTimeFieldsProps) {
  const end = start !== '' && minutes !== null && minutes > 0 ? minutesToTime(timeToMinutes(start) + minutes) : '';

  function handleEndChange(value: string) {
    if (start === '' || value === '') return;
    const length = timeToMinutes(value) - timeToMinutes(start);
    if (length > 0) onMinutesChange(length);
  }

  return (
    <>
      <label>
        <span>{fr.todos.startTimeLabel}</span>
        <input type="time" value={start} onChange={(event) => onStartChange(event.target.value)} />
      </label>
      {start !== '' && (
        <label>
          <span>{fr.todos.endTimeLabel}</span>
          <input type="time" value={end} min={start} onChange={(event) => handleEndChange(event.target.value)} />
        </label>
      )}
      <DurationInput label={fr.todos.estimateLabel} value={minutes} onChange={onMinutesChange} />
    </>
  );
}
