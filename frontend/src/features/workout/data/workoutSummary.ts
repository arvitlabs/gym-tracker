import {
  doseTargets,
  workoutExerciseDone,
  type RecordedExercise,
  type RecordedWorkout,
} from './workoutDraft';

function recorded(
  workout: Pick<RecordedWorkout, 'sections'>,
  section?: string,
) {
  return workout.sections
    .filter(({ name }) => !section || name === section)
    .flatMap(({ items }) => items)
    .filter((item): item is RecordedExercise => !('cue' in item));
}

export type TrainedMuscle = {
  name: string;
  /** Seeded muscle parts that share this name. */
  parts: string[];
  /** Trained as a primary muscle by at least one exercise. */
  main: boolean;
};

function trainedMuscles(exercises: RecordedExercise[]): TrainedMuscle[] {
  const muscles = new Map<string, TrainedMuscle>();
  for (const { role, part } of exercises.flatMap(
    (exercise) => exercise.muscleSnapshot,
  )) {
    // “Triceps — long head” and “Triceps — outer heads” are listed once.
    const name = part.split(' — ')[0];
    const muscle = muscles.get(name) ?? { name, parts: [], main: false };
    if (!muscle.parts.includes(part)) muscle.parts.push(part);
    muscle.main ||= role === 'PRIMARY';
    muscles.set(name, muscle);
  }
  return [...muscles.values()].sort((a, b) => Number(b.main) - Number(a.main));
}

export function workoutSummary(workout: RecordedWorkout) {
  const exercises = recorded(workout);
  const completedSets = exercises
    .flatMap((exercise) => exercise.sets)
    .filter((set) => set.doneAt);
  const weightedSets = exercises
    .filter((exercise) => exercise.loggingMethod === 'REPS_WEIGHT')
    .flatMap((exercise) => exercise.sets)
    .filter(
      (set) =>
        set.doneAt && set.actualReps !== null && set.actualWeightKg !== null,
    );
  const trained = exercises.filter(
    (exercise) => exercise.doneAt || exercise.sets.some((set) => set.doneAt),
  );
  const muscles = trainedMuscles(trained);
  const volumeKg = exercises.reduce(
    (total, exercise) =>
      total +
      (exercise.loggingMethod === 'REPS_WEIGHT'
        ? exercise.sets.reduce(
            (sum, set) =>
              sum +
              (set.doneAt &&
              set.actualReps !== null &&
              set.actualWeightKg !== null
                ? set.actualReps * Number(set.actualWeightKg)
                : 0),
            0,
          )
        : 0),
    0,
  );
  return {
    totalExercises: exercises.length,
    completedExercises: exercises.filter(workoutExerciseDone).length,
    completedSets: completedSets.length,
    muscles,
    volumeKg,
    hasWeightedSets: weightedSets.length > 0,
  };
}

// The server applies the same rule to uploaded workouts.
export function hitTarget(exercise: RecordedExercise) {
  if (exercise.loggingMethod === 'DONE_ONLY') return exercise.doneAt !== null;
  return doseTargets(exercise.targetSnapshot).every((target, index) => {
    const set = exercise.sets[index];
    return (
      Boolean(set?.doneAt) &&
      Number(set.actualReps) >= target.reps &&
      (exercise.loggingMethod === 'REPS' ||
        target.weightKg === null ||
        Number(set.actualWeightKg) >= Number(target.weightKg))
    );
  });
}

/** Main exercises only. Warm-ups and stretches do not affect results. */
export function mainResults(workout: RecordedWorkout) {
  const main = recorded(workout, 'MAIN');
  return {
    mainExercises: main.length,
    completed: main.filter(workoutExerciseDone).length,
    targetsHit: main.filter(hitTarget).length,
  };
}

/** The calendar date of a moment in a time zone, as YYYY-MM-DD. */
export function localDate(time: string | Date, timeZone?: string) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    calendar: 'gregory',
    numberingSystem: 'latn',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(time));
}

// The server applies the same rule to uploaded workouts.
/** Dates on which at least half of the main exercises have activity. */
export function workoutDays(
  workout: Pick<RecordedWorkout, 'sections' | 'timeZone'>,
) {
  const main = recorded(workout, 'MAIN');
  const active = new Map<string, number>();
  for (const exercise of main) {
    const times =
      exercise.loggingMethod === 'DONE_ONLY'
        ? [exercise.doneAt]
        : exercise.sets.map((set) => set.doneAt);
    const dates = new Set(
      times.flatMap((time) =>
        time ? [localDate(time, workout.timeZone)] : [],
      ),
    );
    for (const date of dates) active.set(date, (active.get(date) ?? 0) + 1);
  }
  return [...active]
    .filter(([, count]) => count * 2 >= main.length)
    .map(([date]) => date);
}

const signed = (value: number) =>
  (value > 0 ? '+' : '−') + String(Math.abs(Number(value.toFixed(2))));

/** How one logged set compares with its target, in words. */
export function setResult(exercise: RecordedExercise, index: number) {
  const set = exercise.sets[index];
  const target = doseTargets(exercise.targetSnapshot)[index];
  if (!set?.doneAt) return { label: 'not logged', met: false };
  if (!target) return { label: 'extra set', met: true };
  const reps = Number(set.actualReps) - target.reps;
  const weight =
    exercise.loggingMethod === 'REPS_WEIGHT' && target.weightKg !== null
      ? Number(set.actualWeightKg) - Number(target.weightKg)
      : 0;
  const parts = [
    ...(weight ? [signed(weight) + ' kg'] : []),
    ...(reps ? [signed(reps) + (Math.abs(reps) === 1 ? ' rep' : ' reps')] : []),
  ];
  return {
    label: parts.join(', ') || 'on target',
    met: reps >= 0 && weight >= 0,
  };
}
