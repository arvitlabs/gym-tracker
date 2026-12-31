import { Check, Minus } from 'lucide-react';
import { sectionInfo, setGroups, target } from '../../plan/data/week';
import {
  doseTargets,
  type RecordedExercise,
} from '../../workout/data/workoutDraft';
import { hitTarget, setResult } from '../../workout/data/workoutSummary';

function Exercise({ exercise }: { exercise: RecordedExercise }) {
  const hit = hitTarget(exercise);
  const logged = exercise.sets.some((set) => set.doneAt);
  return (
    <li className="rounded-2xl border border-workout-border bg-panel-workout p-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="min-w-0 text-body leading-tight font-semibold">
          {exercise.nameSnapshot}
        </h3>
        <p
          className={
            'text-caption font-bold tracking-wider uppercase ' +
            (hit
              ? 'text-workout-good'
              : logged
                ? 'text-workout-warning'
                : 'text-workout-muted')
          }
        >
          {hit ? 'Target hit' : logged ? 'Below target' : 'Not done'}
        </p>
      </div>
      <p className="mt-1 text-label font-normal text-workout-muted">
        Your target{' '}
        {setGroups(doseTargets(exercise.targetSnapshot)).join(' + ')}
      </p>
      <ol className="mt-2.5 grid grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] gap-1.5">
        {exercise.sets.map((set, index) => {
          const { label, met } = setResult(exercise, index);
          return (
            <li
              key={set.id}
              className={
                'min-w-0 rounded-xl border bg-workout px-2.5 py-2 ' +
                (set.doneAt && !met
                  ? 'border-workout-warning/50'
                  : 'border-workout-border')
              }
            >
              <p className="text-caption text-workout-muted">
                Set {set.position}
              </p>
              <p className="font-display text-brand leading-tight font-bold tracking-normal">
                {!set.doneAt
                  ? '–'
                  : exercise.loggingMethod === 'REPS_WEIGHT'
                    ? `${Number(set.actualWeightKg)} × ${set.actualReps}`
                    : `${set.actualReps} reps`}
              </p>
              <p
                className={
                  'text-caption font-semibold ' +
                  (!set.doneAt
                    ? 'text-workout-muted'
                    : met
                      ? 'text-workout-good'
                      : 'text-workout-warning')
                }
              >
                {label}
              </p>
            </li>
          );
        })}
      </ol>
    </li>
  );
}

function Movement({
  exercise,
  color,
  card,
}: {
  exercise: RecordedExercise;
  color: string;
  /** Stands alone between the main exercises. */
  card: boolean;
}) {
  const done = exercise.doneAt !== null;
  const Icon = done ? Check : Minus;
  return (
    <li
      className={
        'flex min-h-12 items-center gap-3 border-workout-border px-3 py-2 ' +
        (card ? 'rounded-2xl border bg-panel-workout' : 'not-first:border-t')
      }
    >
      <span
        aria-hidden
        className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-workout-border-strong text-workout-muted"
        style={
          done
            ? {
                backgroundColor: color,
                borderColor: color,
                color: 'var(--color-workout)',
              }
            : undefined
        }
      >
        <Icon className="size-3.5" strokeWidth={3} />
      </span>
      <span
        className={
          'min-w-0 flex-1 text-body leading-tight ' +
          (done ? '' : 'text-workout-muted')
        }
      >
        {exercise.nameSnapshot}
        <span className="sr-only">{done ? ', done' : ', not done'}</span>
      </span>
      <span className="max-w-[45%] text-right text-label font-normal text-workout-muted">
        {target(exercise.targetSnapshot)}
      </span>
    </li>
  );
}

export default function PastSection({
  name,
  exercises,
}: {
  name: string;
  exercises: RecordedExercise[];
}) {
  const { title, color } = sectionInfo(name);
  const main = name === 'MAIN';
  const count = exercises.filter((exercise) =>
    main ? hitTarget(exercise) : exercise.doneAt,
  ).length;
  return (
    <section aria-label={title}>
      <div className="mb-2 flex justify-between gap-3 text-label">
        <h2
          className="flex items-center gap-2 font-bold tracking-wider uppercase"
          style={{ color }}
        >
          <span aria-hidden className="h-4 w-1 rounded-sm bg-current" />
          {title}
        </h2>
        <p className="font-normal text-workout-muted">
          {count}/{exercises.length} {main ? 'targets hit' : 'done'}
        </p>
      </div>
      <ul
        className={
          main
            ? 'grid gap-2'
            : 'rounded-2xl border border-workout-border bg-panel-workout'
        }
      >
        {exercises.map((exercise) =>
          exercise.loggingMethod === 'DONE_ONLY' ? (
            <Movement
              key={exercise.id}
              exercise={exercise}
              color={color}
              card={main}
            />
          ) : (
            <Exercise key={exercise.id} exercise={exercise} />
          ),
        )}
      </ul>
    </section>
  );
}
