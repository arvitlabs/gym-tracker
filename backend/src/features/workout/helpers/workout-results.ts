import type { WorkoutExerciseDto } from '../dto/upload-workout.dto';
import { snapshotTargets } from './workout-rules';

type SavedExercise = {
  loggingMethod: WorkoutExerciseDto['loggingMethod'];
  targetSnapshot: unknown;
  doneAt: Date | null;
  sets: {
    actualReps: number | null;
    actualWeightKg: { toString(): string } | null;
    doneAt: Date | null;
  }[];
};

/** A target is hit when each target set is logged with its reps and weight. */
export function hitTarget(exercise: SavedExercise) {
  if (exercise.loggingMethod === 'DONE_ONLY') return exercise.doneAt !== null;
  const { dose } = exercise.targetSnapshot as {
    dose: WorkoutExerciseDto['targetSnapshot'];
  };
  const targets = snapshotTargets({
    loggingMethod: exercise.loggingMethod,
    targetSnapshot: dose,
  });
  return (
    targets !== null &&
    targets.every((target, index) => {
      const set = exercise.sets[index];
      return (
        Boolean(set?.doneAt) &&
        Number(set.actualReps) >= target.reps &&
        (target.weightKg === null ||
          Number(set.actualWeightKg) >= Number(target.weightKg))
      );
    })
  );
}
