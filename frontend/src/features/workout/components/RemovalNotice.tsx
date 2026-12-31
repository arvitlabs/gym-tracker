import { removalDate } from '../data/activeWorkout';
import type { CompletedWorkout } from '../data/workoutDraft';

const weekMs = 7 * 86400000;

/** Warns in the last week that an upload is still possible. */
export default function RemovalNotice({
  workout,
}: {
  workout: CompletedWorkout;
}) {
  const date = removalDate(workout);
  if (date.getTime() - Date.now() > weekMs) return null;
  // Past the date it stays until one more upload has been tried.
  const until =
    date.getTime() > Date.now()
      ? 'after ' +
        new Intl.DateTimeFormat(undefined, {
          month: 'short',
          day: 'numeric',
        }).format(date)
      : 'if the next upload fails';
  return (
    <span className="block text-label font-semibold text-workout-warning">
      Will be removed from this phone {until}
    </span>
  );
}
