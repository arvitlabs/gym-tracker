import { useOnlineStatus } from '@/hooks/useConnection';
import { useEffect, useState } from 'react';
import {
  Link,
  useOutletContext,
  useParams,
  useSearchParams,
} from 'react-router';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  loadExerciseDetails,
  type ExerciseDetails,
} from '../data/exerciseDetails';
import { preferredMedia } from '../data/exerciseMedia';
import { hasProgression, sectionInfo, target } from '../data/week';
import {
  applyNewStage,
  workoutExercise,
} from '../../workout/data/activeWorkout';
import ExerciseMediaView from '../components/ExerciseMediaView';
import ExerciseStages from '../components/ExerciseStages';

export default function ExerciseDetailsPage() {
  const { userId } = useOutletContext<{ userId: string }>();
  const { itemId = '' } = useParams();
  const [searchParams] = useSearchParams();
  const fromWorkout = searchParams.get('from') === 'workout';
  const online = useOnlineStatus();
  const [data, setData] = useState<ExerciseDetails>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  // The same exercise in the workout the user came from.
  const [running, setRunning] =
    useState<Awaited<ReturnType<typeof workoutExercise>>>(null);
  function reload() {
    setData(undefined);
    setError('');
    setAttempt((value) => value + 1);
  }
  useEffect(() => {
    let active = true;
    loadExerciseDetails(userId, itemId)
      .then((value) => {
        if (active) setData(value);
      })
      .catch((err: unknown) => {
        if (active)
          setError(
            err instanceof Error
              ? err.message
              : 'Could not load exercise details.',
          );
      });
    return () => {
      active = false;
    };
  }, [userId, itemId, attempt]);
  useEffect(() => {
    if (!fromWorkout) return;
    let active = true;
    workoutExercise(userId, itemId)
      .then((value) => {
        if (active) setRunning(value);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [userId, itemId, fromWorkout, attempt]);
  async function changeStage() {
    try {
      if (!running) return 'Exercise stage updated.';
      return (await applyNewStage(userId, itemId))
        ? 'Exercise stage updated in this workout.'
        : 'Exercise stage updated. It starts with your next workout.';
    } catch {
      return 'Exercise stage updated. This workout keeps its exercise.';
    } finally {
      reload();
    }
  }

  if (error)
    return (
      <main className="mx-auto grid max-w-lg gap-4 p-5 text-body">
        <p role="alert">{error}</p>
        <Button className="min-h-12" onClick={reload}>
          Retry
        </Button>
        <Link to={fromWorkout ? '/workout' : '/plan'} className="underline">
          {fromWorkout ? 'Back to workout' : 'Back to plan'}
        </Link>
      </main>
    );
  if (!data)
    return (
      <main className="p-5 text-body" role="status">
        Loading exercise details…
      </main>
    );
  const { exercise } = data;
  const clip = preferredMedia(exercise.media, 'MOVEMENT');
  const guide = preferredMedia(exercise.media, 'GUIDE');
  return (
    <main className="mx-auto grid w-full max-w-lg gap-5 p-5 pb-10 text-body">
      <div className="grid gap-3">
        {clip && (
          <ExerciseMediaView key={clip.url} media={clip} name={exercise.name} />
        )}
        {guide ? (
          <ExerciseMediaView
            key={guide.url}
            media={guide}
            name={exercise.name}
          />
        ) : (
          <p className="rounded-xl border border-workout-border bg-panel-workout p-4 text-workout-muted">
            Video link pending
          </p>
        )}
      </div>
      {!online && (
        <p
          role="status"
          className="rounded-xl border border-workout-border bg-panel-workout p-3"
        >
          Offline · Saved exercise and current targets. Connect to change
          progression.
        </p>
      )}
      {running && running.exercise.exerciseId !== exercise.id && (
        <p
          role="status"
          className="rounded-xl border border-workout-border bg-panel-workout p-3"
        >
          Today’s workout still uses {running.exercise.nameSnapshot}. This is
          your exercise from the next workout.
        </p>
      )}
      <header className="grid gap-2">
        <p className="text-caption font-semibold uppercase tracking-widest text-workout-accent">
          {data.focus} · {sectionInfo(data.section).title}
        </p>
        <h2 className="font-display text-title font-bold uppercase">
          {exercise.name}
        </h2>
        <p className="text-body text-workout-muted">{target(data.dose)}</p>
      </header>
      {(['PRIMARY', 'SECONDARY'] as const).map((role) => {
        const targets = exercise.targets?.filter(
          (entry) => entry.role === role,
        );
        if (!targets?.length) return null;
        return (
          <section key={role} className="grid gap-2">
            <h3 className="text-caption font-semibold uppercase tracking-widest text-workout-muted">
              {role === 'PRIMARY' ? 'Primary muscles' : 'Supporting muscles'}
            </h3>
            <div className="flex flex-wrap gap-2">
              {targets.map((entry) => (
                <span
                  key={entry.muscle + entry.part}
                  className="rounded-full border border-workout-border bg-panel-workout px-3 py-2 text-body"
                >
                  {entry.muscle} · {entry.part}
                </span>
              ))}
            </div>
          </section>
        );
      })}
      {data.stage && (
        <p className="text-workout-muted">
          {data.stage.effort} · {data.stage.restSec} seconds rest
          {data.stage.notes && ' · ' + data.stage.notes}
        </p>
      )}
      {data.stage && (!fromWorkout || running) && (
        <ExerciseStages
          key={exercise.id}
          itemId={itemId}
          effect={
            !running
              ? undefined
              : running.logged
                ? `You already logged ${running.exercise.nameSnapshot} today, so it stays in this workout.`
                : 'It replaces this exercise in your current workout.'
          }
          onChanged={changeStage}
        />
      )}
      {hasProgression(data.section, exercise.targetType) && (
        <Button
          asChild
          className="h-auto min-h-13 whitespace-normal rounded-xl bg-workout-accent text-body font-semibold text-workout-on-accent"
        >
          <Link
            to={
              '/plan/exercises/' +
              itemId +
              '/progression' +
              (fromWorkout ? '?from=workout' : '')
            }
          >
            Exercise progression · Sets, reps and weight
          </Link>
        </Button>
      )}
      <section className="grid gap-3">
        <h3 className="text-caption font-semibold uppercase tracking-widest text-workout-muted">
          How to do it
        </h3>
        {exercise.instructions.length ? (
          <ol className="list-decimal space-y-2 pl-5">
            {exercise.instructions.map((instruction, index) => (
              <li key={index}>{instruction}</li>
            ))}
          </ol>
        ) : (
          <p className="text-workout-muted">
            Instructions are not available yet.
          </p>
        )}
      </section>
      {exercise.commonMistakes.length > 0 && (
        <section className="grid gap-3">
          <h3 className="text-caption font-semibold uppercase tracking-widest text-workout-muted">
            Common mistakes
          </h3>
          <ul className="grid gap-2">
            {exercise.commonMistakes.map((mistake, index) => (
              <li key={index} className="flex gap-2.5 text-workout-soft">
                <X
                  aria-hidden
                  className="mt-1 size-4 shrink-0 text-workout-warning"
                />
                {mistake}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
