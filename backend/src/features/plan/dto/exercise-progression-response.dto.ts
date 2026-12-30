export type ExerciseProgressionView = {
  exerciseId: string;
  name: string;
  targetType: string;
  defaults: { sets: number; reps: number };
  version: number;
  currentTargetId: string;
  targets: {
    id: string;
    sessionsToStay: number;
    sessions: number;
    sets: { reps: number; weightKg: number | null }[];
  }[];
  track: {
    id: string;
    muscle: string;
    position: number;
    stages: {
      position: number;
      name: string;
      exerciseId: string;
      sets: number;
      repMin: number | null;
      repMax: number | null;
      timeSec: number | null;
      restSec: number;
      effort: string;
      notes: string | null;
      // Top of the rep range on every set, for this many sessions in a row.
      moveOn: { sessions: number; weeks: number } | null;
    }[];
  } | null;
};
