import { useToday } from '@/hooks/useToday';
import type { CompletedWorkout } from '../../workout/data/workoutDraft';
import { localDate, workoutDays } from '../../workout/data/workoutSummary';
import { useTrainingProgress } from '../data/useTrainingProgress';
import ProgressNotice from './ProgressNotice';

/** The week and month after finishing a workout. */
export default function FinishedProgress({
  userId,
  workout,
}: {
  userId: string;
  workout: CompletedWorkout;
}) {
  const today = localDate(useToday());
  const { state, week, month, retry } = useTrainingProgress(userId, today);
  return (
    <section
      aria-label="Your progress"
      className="grid gap-3 rounded-2xl border border-workout-border bg-panel-workout p-4"
    >
      <div className="flex items-center gap-4">
        <p className="font-display text-display text-workout-accent">
          {week.count}
        </p>
        <div className="min-w-0">
          <h2 className="font-display text-title leading-none font-bold uppercase">
            {week.target
              ? `of ${week.target} days this week`
              : 'workout days this week'}
          </h2>
          <p className="mt-1 text-label font-normal text-workout-muted">
            {month.count}
            {month.target ? ` of ${month.target}` : ''} this month
          </p>
        </div>
      </div>
      {!workoutDays(workout).length && (
        <p className="text-label font-normal text-workout-soft">
          This one doesn’t count as a workout day. Log at least half of the main
          exercises next time.
        </p>
      )}
      <ProgressNotice state={state} onRetry={retry} />
    </section>
  );
}
