import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router';
import { Button } from '@/components/ui/button';
import type { Account } from '../../account/data/session';
import { completedWorkout } from '../data/activeWorkout';
import FinishedProgress from '../../progress/components/FinishedProgress';
import BodyMap from '../components/BodyMap';
import SyncStatus from '../components/SyncStatus';
import { workoutSummary } from '../data/workoutSummary';
import type { CompletedWorkout } from '../data/workoutDraft';

export default function WorkoutCompletePage() {
  const { userId } = useOutletContext<Account>();
  const { workoutId } = useParams();
  const [workout, setWorkout] = useState<CompletedWorkout | null | undefined>();

  useEffect(() => {
    let mounted = true;
    if (!workoutId) return;
    const read = () =>
      void completedWorkout(userId, workoutId)
        .then((value) => {
          if (mounted) setWorkout(value);
        })
        .catch(() => {
          if (mounted) setWorkout(null);
        });
    read();
    window.addEventListener('gym-workout-updated', read);
    return () => {
      mounted = false;
      window.removeEventListener('gym-workout-updated', read);
    };
  }, [userId, workoutId]);

  if (workout === undefined)
    return (
      <main className="p-5 text-body" role="status">
        Opening your workout summary…
      </main>
    );
  if (!workout)
    return (
      <main className="mx-auto grid max-w-lg gap-4 p-5 text-body" role="alert">
        <p>This completed workout is not available on this phone.</p>
        <Button asChild className="min-h-12 text-body">
          <Link to="/home">Back to Today</Link>
        </Button>
      </main>
    );

  const summary = workoutSummary(workout);
  return (
    <main className="min-h-dvh bg-workout px-5 py-8 font-body text-workout-text">
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-lg flex-col justify-between gap-8">
        <div className="space-y-5">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-label font-semibold tracking-wider text-workout-muted uppercase">
                {workout.focus} · {workout.location === 'GYM' ? 'Gym' : 'Home'}
              </p>
              <h1 className="font-display text-display font-bold uppercase">
                Done.
              </h1>
              <p className="mt-2 text-body text-workout-muted">
                {summary.completedExercises} of {summary.totalExercises}{' '}
                exercises completed
              </p>
            </div>
            {summary.completedExercises < summary.totalExercises && (
              <span className="mb-1 shrink-0 rounded-full bg-[#2B2614] px-2.5 py-1 text-label font-bold uppercase text-workout-warning">
                Finished early
              </span>
            )}
          </div>
          <section className="flex flex-wrap gap-3.5 rounded-2xl border border-workout-border bg-panel-workout p-4">
            <BodyMap muscles={summary.muscles} />
            <div className="min-w-34 flex-1">
              <h2 className="mb-2.5 text-label font-semibold tracking-wider text-workout-muted uppercase">
                Muscles worked
              </h2>
              {summary.muscles.length ? (
                <ul className="grid gap-1.5">
                  {summary.muscles.map(({ name, main }) => (
                    <li
                      key={name}
                      className={
                        'flex items-center gap-2 text-body leading-tight ' +
                        (main ? 'font-semibold' : 'text-workout-muted')
                      }
                    >
                      <span
                        aria-hidden
                        className={
                          'size-2.5 shrink-0 rounded-[3px] bg-workout-accent ' +
                          (main ? '' : 'opacity-45')
                        }
                      />
                      <span className="min-w-0">
                        {name}
                        {!main && (
                          <span className="text-label font-normal">
                            {' '}
                            · assist
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-body text-workout-muted">
                  No muscle areas recorded yet.
                </p>
              )}
            </div>
          </section>
          <div className="grid grid-cols-3 gap-2">
            {[
              [String(summary.completedSets), 'sets logged'],
              [
                summary.hasWeightedSets
                  ? new Intl.NumberFormat(undefined, {
                      maximumFractionDigits: 2,
                    }).format(summary.volumeKg)
                  : '—',
                'kg volume',
              ],
              [String(Math.floor(workout.durationSeconds / 60)), 'active min'],
            ].map(([value, label]) => (
              <div
                key={label}
                className="min-w-0 rounded-2xl border border-workout-border p-3"
              >
                <p className="break-words font-display text-title font-bold text-workout-accent">
                  {value}
                </p>
                <p className="text-label font-normal text-workout-muted">
                  {label}
                </p>
              </div>
            ))}
          </div>
          <FinishedProgress userId={userId} workout={workout} />
          <SyncStatus userId={userId} workout={workout} />
        </div>
        <Button
          asChild
          className="min-h-16 w-full rounded-2xl bg-workout-accent font-display text-title font-bold uppercase text-workout-on-accent hover:bg-workout-accent/90"
        >
          <Link to="/home">Done</Link>
        </Button>
      </div>
    </main>
  );
}
