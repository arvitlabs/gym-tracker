import { Link, useOutletContext } from 'react-router';
import { Button } from '@/components/ui/button';
import type { Account } from '../../account/data/session';
import HistoryRow from '../components/HistoryRow';
import { useToday } from '@/hooks/useToday';
import { localDate } from '../../workout/data/workoutSummary';
import ProgressSummary from '../components/ProgressSummary';
import { useWorkoutHistory } from '../data/useWorkoutHistory';

export default function ProgressPage() {
  const { userId } = useOutletContext<Account>();
  const { workouts, state, more, hasMore, loadMore, retry } =
    useWorkoutHistory(userId);
  const today = localDate(useToday());
  return (
    <main className="mx-auto max-w-lg space-y-4 px-5 pt-5 pb-10 text-body">
      <ProgressSummary userId={userId} today={today} />
      {state === 'offline' && (
        <div
          role="status"
          className="grid gap-3 rounded-xl border border-workout-border bg-panel-workout p-4"
        >
          <p>
            {workouts.length
              ? 'You’re offline. Showing the workouts on this phone.'
              : 'You’re offline and there are no workouts on this phone. Connect to see your history.'}
          </p>
          <Button
            variant="outline"
            className="min-h-11 border-workout-border-strong bg-transparent text-body"
            onClick={retry}
          >
            Try again
          </Button>
        </div>
      )}
      {state === 'failed' && (
        <div
          role="alert"
          className="grid gap-3 rounded-xl border border-workout-border bg-panel-workout p-4"
        >
          <p>
            Could not load your history.
            {workouts.length > 0 &&
              ' Showing the workouts already on this phone.'}
          </p>
          <Button className="min-h-11 text-body" onClick={retry}>
            Try again
          </Button>
        </div>
      )}
      {state === 'loading' && !workouts.length && (
        <p role="status">Loading your history…</p>
      )}
      {state === 'ready' && !workouts.length && (
        <section className="grid gap-3 rounded-2xl border border-workout-border bg-panel-workout p-5">
          <h2 className="font-display text-title font-bold uppercase">
            No workouts yet
          </h2>
          <p className="text-workout-muted">
            Finish your first workout and it will show up here.
          </p>
          <Button asChild className="min-h-12 text-body">
            <Link to="/home">Go to Today</Link>
          </Button>
        </section>
      )}
      {workouts.length > 0 && (
        <section aria-labelledby="history">
          <h2
            id="history"
            className="mb-2 text-label font-bold tracking-wider text-workout-muted uppercase"
          >
            History
          </h2>
          <ul>
            {workouts.map((entry) => (
              <HistoryRow key={entry.id} entry={entry} />
            ))}
          </ul>
          {more === 'failed' && (
            <p role="alert" className="mt-3 text-red-300">
              Could not load older workouts.
            </p>
          )}
          {hasMore && (
            <Button
              variant="outline"
              disabled={more === 'loading'}
              className="mt-3 min-h-12 w-full rounded-xl border-workout-border-strong bg-transparent text-body"
              onClick={() => void loadMore()}
            >
              {more === 'loading'
                ? 'Loading…'
                : more === 'failed'
                  ? 'Try again'
                  : 'Show older workouts'}
            </Button>
          )}
        </section>
      )}
    </main>
  );
}
