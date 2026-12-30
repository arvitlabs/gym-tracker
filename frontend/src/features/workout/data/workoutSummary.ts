import {
  doseTargets,
  workoutExerciseDone,
  workoutMovements,
  type CompletedWorkout,
  type WorkoutExerciseDraft,
} from './workoutDraft';

export function workoutSummary(workout: CompletedWorkout) {
  const exercises = workout.sections
    .flatMap((section) => section.items)
    .filter((item): item is WorkoutExerciseDraft => 'sourcePlanItemId' in item);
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
  const muscles = [
    ...new Set(
      trained.flatMap((exercise) =>
        exercise.muscleSnapshot
          .filter((target) => target.role === 'PRIMARY')
          .map((target) => target.part),
      ),
    ),
  ];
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
function hitTarget(exercise: WorkoutExerciseDraft) {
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
export function mainResults(workout: CompletedWorkout) {
  const main = workoutMovements(workout)
    .filter(({ section }) => section.name === 'MAIN')
    .map(({ item }) => item);
  return {
    mainExercises: main.length,
    completed: main.filter(workoutExerciseDone).length,
    targetsHit: main.filter(hitTarget).length,
  };
}
