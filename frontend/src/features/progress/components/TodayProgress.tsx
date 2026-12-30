import type { useTrainingProgress } from '../data/useTrainingProgress';
import ProgressNotice from './ProgressNotice';
import WeekRing from './WeekRing';

function message(
  week: ReturnType<typeof useTrainingProgress>['week'],
  workoutToday: boolean,
) {
  if (!week.target) return null;
  const remaining = week.target - week.count;
  if (remaining <= 0) return 'Weekly goal reached';
  // Do not count down to a goal this week can no longer reach.
  if (remaining > week.left) return null;
  return (
    `${remaining} to go this week` +
    (workoutToday ? ` — today makes it ${week.count + 1}` : '')
  );
}

export default function TodayProgress({
  progress,
  today,
  workoutToday,
}: {
  progress: ReturnType<typeof useTrainingProgress>;
  today: string;
  /** Today's workout is still ahead and would add a day. */
  workoutToday: boolean;
}) {
  const { state, week, month, days, retry } = progress;
  if (state === 'loading' && !days.size)
    return (
      <section
        aria-label="Your progress"
        className="min-h-44 rounded-2xl border border-workout-border bg-panel-workout p-4"
      >
        <p role="status" className="text-body text-workout-muted">
          Loading your progress…
        </p>
      </section>
    );
  const note = message(week, workoutToday);
  return (
    <section
      aria-label="Your progress"
      className="grid gap-3 rounded-2xl border border-workout-border bg-panel-workout p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-label font-bold tracking-wider text-workout-accent uppercase">
            {new Intl.DateTimeFormat(undefined, {
              month: 'long',
              timeZone: 'UTC',
            }).format(new Date(today + 'T00:00:00Z'))}
          </p>
          <p className="font-display text-display text-workout-accent">
            {month.count}
          </p>
          <p className="text-label font-normal text-workout-muted">
            {month.target ? `of ${month.target} workout days` : 'workout days'}
          </p>
        </div>
        <WeekRing week={week} />
      </div>
      {note && (
        <p className="flex items-center gap-2.5 rounded-xl bg-workout px-3 py-2.5 text-body leading-tight font-semibold">
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full bg-workout-accent"
          />
          {note}
        </p>
      )}
      <ProgressNotice state={state} onRetry={retry} />
    </section>
  );
}
