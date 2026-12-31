import { IsOptional, IsUUID } from 'class-validator';
import type {
  Location,
  LoggingMethod,
  MuscleRole,
} from '../../../generated/prisma/client';

export class WorkoutHistoryQuery {
  /** The last workout already shown. The page continues after it. */
  @IsOptional() @IsUUID() before?: string;
}

export type WorkoutHistoryEntry = {
  id: string;
  focus: string;
  location: Location;
  startedAt: Date;
  timeZone: string;
  durationSeconds: number;
  // Main exercises only. Warm-ups and stretches do not affect results.
  mainExercises: number;
  completed: number;
  targetsHit: number;
};

export type WorkoutHistoryPage = {
  workouts: WorkoutHistoryEntry[];
  next: string | null;
};

export type WorkoutDetail = {
  id: string;
  focus: string;
  location: Location;
  startedAt: Date;
  timeZone: string;
  durationSeconds: number;
  sections: {
    name: string;
    items: {
      id: string;
      nameSnapshot: string;
      muscleSnapshot: { role: MuscleRole; muscle: string; part: string }[];
      loggingMethod: LoggingMethod;
      // The prescription as it was shown at Start.
      targetSnapshot: unknown;
      doneAt: Date | null;
      sets: {
        id: string;
        position: number;
        actualReps: number | null;
        actualWeightKg: string | null;
        doneAt: Date | null;
      }[];
    }[];
  }[];
};
