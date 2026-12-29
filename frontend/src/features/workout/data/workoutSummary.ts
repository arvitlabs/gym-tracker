import {
  workoutExerciseDone,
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
