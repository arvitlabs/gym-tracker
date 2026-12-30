import { useTrainingProgress } from '../data/useTrainingProgress';
import MonthCalendar from './MonthCalendar';
import ProgressNotice from './ProgressNotice';

const plural = (count: number) =>
  count === 1 ? 'workout day' : 'workout days';

export default function ProgressSummary({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  const { state, week, lastWeek, month, days, retry } = useTrainingProgress(
    userId,
    today,
  );
  if (state === 'loading' && !days.size)
    return (
      <p role="status" className="text-body">
        Loading your progress…
      </p>
    );
  const remaining = week.target ? week.target - week.count : null;
  const goal =
    remaining === null
      ? null
      : remaining <= 0
        ? 'You reached your goal this week.'
        : remaining <= week.left
          ? `${remaining} more ${plural(remaining)} this week ${remaining === 1 ? 'gets' : 'get'} you to your goal.`
          : null;
  const feedback = [
    lastWeek.target &&
      lastWeek.count > 0 &&
      `You trained ${lastWeek.count} of ${lastWeek.target} days last week.`,
    goal,
  ].filter(Boolean);
  return (
    <>
      <section
        aria-label="This week"
        className="rounded-2xl border border-workout-border bg-panel-workout p-4"
      >
        <p className="flex flex-wrap items-baseline gap-x-2.5">
          <span className="font-display text-display text-workout-accent">
            {week.count}
          </span>
          <span className="text-body">
            {week.target ? `of ${week.target} ` : ''}
            {plural(week.target ?? week.count)} this week
          </span>
        </p>
        {feedback.length > 0 && (
          <p className="mt-3 border-t border-workout-border pt-3 text-body text-workout-soft">
            {feedback.join(' ')}
          </p>
        )}
      </section>
      <section
        aria-label="This month"
        className="grid gap-3 rounded-2xl border border-workout-border p-4"
      >
        <p className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="flex items-baseline gap-2">
            <span className="font-display text-title font-bold">
              {month.count}
            </span>
            <span className="text-label font-normal text-workout-soft">
              {plural(month.count)} in{' '}
              {new Intl.DateTimeFormat(undefined, {
                month: 'long',
                timeZone: 'UTC',
              }).format(new Date(today + 'T00:00:00Z'))}
            </span>
          </span>
          {month.target && (
            <span className="text-label font-normal text-workout-muted">
              Goal {month.target}
            </span>
          )}
        </p>
        <MonthCalendar today={today} days={days} />
      </section>
      {/* The history below already says when the phone is offline. */}
      {state === 'failed' && <ProgressNotice state={state} onRetry={retry} />}
    </>
  );
}
