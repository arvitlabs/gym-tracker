import { Link, useOutletContext, useParams } from 'react-router';
import { Button } from '@/components/ui/button';
import type { Account } from '../../account/data/session';
import SyncStatus from '../../workout/components/SyncStatus';
import type { RecordedExercise } from '../../workout/data/workoutDraft';
import { mainResults, workoutSummary } from '../../workout/data/workoutSummary';
import PastSection from '../components/PastSection';
import { usePastWorkout } from '../data/usePastWorkout';

const messages = {
  offline:
    'This workout isn’t on this phone. Connect to the internet to open it.',
  missing: 'We couldn’t find this workout.',
  failed: 'Could not load this workout.',
};

export default function PastWorkoutPage() {
  const { userId } = useOutletContext<Account>();
  const { workoutId = '' } = useParams();
  const { workout, waiting, state, retry } = usePastWorkout(userId, workoutId);
  if (state === 'loading' && !workout)
    return (
      <main className="p-5 text-body" role="status">
        Opening your workout…
      </main>
    );
  if (!workout)
    return (
      <main className="mx-auto grid max-w-lg gap-4 p-5 text-body">
        <p role="alert">{messages[state as keyof typeof messages]}</p>
        {state !== 'missing' && (
          <Button className="min-h-12 text-body" onClick={retry}>
            Try again
          </Button>
        )}
        <Link to="/progress" className="underline">
          Back to Progress
        </Link>
      </main>
    );
  const summary = workoutSummary(workout);
  const results = mainResults(workout);
  const stats = [
    [`${results.targetsHit}/${results.mainExercises}`, 'targets hit'],
    [
      summary.hasWeightedSets
        ? new Intl.NumberFormat(undefined, {
            maximumFractionDigits: 2,
          }).format(summary.volumeKg)
        : '–',
      'kg volume',
    ],
    [String(Math.floor(workout.durationSeconds / 60)), 'active min'],
  ];
  return (
    <main className="mx-auto max-w-lg space-y-5 px-5 pt-5 pb-10 text-body">
      <div>
        <p className="text-label font-semibold tracking-wider text-workout-muted uppercase">
          {new Intl.DateTimeFormat(undefined, {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: workout.timeZone,
          }).format(new Date(workout.startedAt))}{' '}
          · {workout.location === 'GYM' ? 'Gym' : 'Home'}
        </p>
        <h2 className="font-display text-week-title font-bold uppercase">
          {workout.focus}
        </h2>
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {stats.map(([value, label]) => (
          <div
            key={label}
            className="flex min-w-0 flex-col-reverse justify-end rounded-2xl bg-panel-workout p-3"
          >
            <dt className="text-label font-normal text-workout-muted">
              {label}
            </dt>
            <dd className="font-display text-title font-bold break-words">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {waiting && <SyncStatus userId={userId} workout={waiting} />}
      {workout.sections.map((section, index) => {
        const exercises = section.items.filter(
          (item): item is RecordedExercise => !('cue' in item),
        );
        return (
          exercises.length > 0 && (
            <PastSection
              key={index}
              name={section.name}
              exercises={exercises}
            />
          )
        );
      })}
    </main>
  );
}
