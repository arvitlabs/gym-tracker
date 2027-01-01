import {
  preferredMedia,
  type ExerciseMedia,
} from '../../plan/data/exerciseMedia';
import type { Movement, Week, WorkoutDay } from '../../plan/data/week';

export type LoggingMethod = 'REPS_WEIGHT' | 'REPS' | 'DONE_ONLY';

export type WorkoutSetDraft = {
  id: string;
  position: number;
  targetReps: number | null;
  targetWeightKg: string | null;
  actualReps: number | null;
  actualWeightKg: string | null;
  doneAt: string | null;
};

export type WorkoutExerciseDraft = {
  id: string;
  sourcePlanItemId: string;
  exerciseId: string;
  nameSnapshot: string;
  muscleSnapshot: {
    role: 'PRIMARY' | 'SECONDARY';
    muscle: string;
    part: string;
  }[];
  /** Shown during the workout only. It is not uploaded. */
  clip?: ExerciseMedia;
  targetType: string | null;
  trackStageId: string | null;
  progressionTargetId: string | null;
  targetSnapshot: Movement['dose'];
  loggingMethod: LoggingMethod;
  doneAt: string | null;
  sets: WorkoutSetDraft[];
};

export type WorkoutDraft = {
  id: string;
  userId: string;
  planId: string;
  sourceDayId: string;
  weekday: string;
  focus: string;
  location: 'GYM' | 'HOME';
  startedAt: string;
  timeZone: string;
  activeMs: number;
  currentExerciseId?: string | null;
  sections: {
    id: string;
    name: string;
    position: number;
    items: ({ id: string; cue: string } | WorkoutExerciseDraft)[];
  }[];
};

export type CompletedWorkout = WorkoutDraft & {
  endedAt: string;
  durationSeconds: number;
  syncStatus: 'PENDING' | 'SYNCED' | 'FAILED';
  syncError?: string;
  /** When the server first refused this workout. */
  failedAt?: string;
};

// The upload accepts the same limits.
export const maxReps = 1000;
export const maxSets = 30;

/** The part of a finished workout that both the phone and the server keep. */
export type RecordedExercise = Pick<
  WorkoutExerciseDraft,
  | 'id'
  | 'nameSnapshot'
  | 'muscleSnapshot'
  | 'targetSnapshot'
  | 'loggingMethod'
  | 'doneAt'
> & {
  sets: Pick<
    WorkoutSetDraft,
    'id' | 'position' | 'actualReps' | 'actualWeightKg' | 'doneAt'
  >[];
};
export type RecordedWorkout = Pick<
  CompletedWorkout,
  'id' | 'focus' | 'location' | 'startedAt' | 'timeZone' | 'durationSeconds'
> & {
  sections: {
    name: string;
    items: ({ id: string; cue: string } | RecordedExercise)[];
  }[];
};

function loggingMethod(section: string, targetType?: string): LoggingMethod {
  if (section !== 'MAIN') return 'DONE_ONLY';
  if (targetType === 'WEIGHT_REPS') return 'REPS_WEIGHT';
  if (targetType === 'REPS' || targetType === 'REPS_PER_SIDE') return 'REPS';
  return 'DONE_ONLY';
}

/** The reps and weight asked for in each set. */
export function doseTargets(dose: Movement['dose']) {
  return (
    dose?.targetSets ??
    Array.from({ length: dose?.sets ?? 1 }, () => ({
      reps: dose?.reps ?? dose?.repMin ?? 0,
      weightKg: dose?.weightKg ?? null,
    }))
  );
}

function targetSets(
  movement: Movement,
  method: LoggingMethod,
): WorkoutSetDraft[] {
  if (method === 'DONE_ONLY') return [];
  const targets = doseTargets(movement.dose);
  if (
    !targets.length ||
    targets.some((set) => !Number.isInteger(set.reps) || set.reps < 1)
  )
    throw new Error(
      'This exercise has no valid rep target. Refresh your plan.',
    );
  return targets.map((target, index) => ({
    id: crypto.randomUUID(),
    position: index + 1,
    targetReps: target.reps,
    targetWeightKg: method === 'REPS_WEIGHT' ? target.weightKg : null,
    actualReps: null,
    actualWeightKg: null,
    doneAt: null,
  }));
}

/** Freeze one planned exercise as it is now. */
export function draftExercise(
  section: string,
  item: Movement,
): WorkoutExerciseDraft {
  const method = loggingMethod(section, item.exercise.targetType);
  return {
    id: crypto.randomUUID(),
    sourcePlanItemId: item.id,
    exerciseId: item.exercise.id,
    nameSnapshot: item.exercise.name,
    muscleSnapshot: structuredClone(item.exercise.targets ?? []),
    clip: preferredMedia(item.exercise.media, 'MOVEMENT'),
    targetType: item.exercise.targetType ?? null,
    trackStageId: item.stage?.id ?? null,
    progressionTargetId: item.targetId ?? null,
    targetSnapshot: structuredClone(item.dose),
    loggingMethod: method,
    doneAt: null,
    sets: targetSets(item, method),
  };
}

export function createWorkoutDraft(
  userId: string,
  week: Week,
  day: WorkoutDay,
  startedAt = new Date(),
  timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
): WorkoutDraft {
  if (!timeZone) throw new Error('Your phone time zone is unavailable.');
  const sections = day.sections.map((section, sectionIndex) => ({
    id: section.id,
    name: section.name,
    position: sectionIndex + 1,
    items: section.items.map((item) => {
      if ('cue' in item) return { id: item.id, cue: item.cue };
      return draftExercise(section.name, item);
    }),
  }));
  const first = sections
    .flatMap((section) => section.items)
    .find((item) => 'sourcePlanItemId' in item);
  return {
    id: crypto.randomUUID(),
    userId,
    planId: week.planId,
    sourceDayId: day.id,
    weekday: day.weekday,
    focus: day.focus,
    location: week.location ?? 'GYM',
    startedAt: startedAt.toISOString(),
    timeZone,
    activeMs: 0,
    currentExerciseId: first?.id ?? null,
    sections,
  };
}

export const hasActivity = (exercise: WorkoutExerciseDraft) =>
  exercise.doneAt !== null || exercise.sets.some((set) => set.doneAt);

export function currentWorkoutExercise(draft: WorkoutDraft) {
  const items = draft.sections
    .flatMap((section) => section.items)
    .filter((item): item is WorkoutExerciseDraft => 'sourcePlanItemId' in item);
  return items.find((item) => item.id === draft.currentExerciseId) ?? items[0];
}

/** Every exercise in order with its section, without the text cues. */
export function workoutMovements(draft: WorkoutDraft) {
  return draft.sections.flatMap((section) =>
    section.items.flatMap((item) => ('cue' in item ? [] : [{ section, item }])),
  );
}

export function workoutExerciseDone(
  exercise: Pick<RecordedExercise, 'loggingMethod' | 'doneAt' | 'sets'>,
) {
  return exercise.loggingMethod === 'DONE_ONLY'
    ? exercise.doneAt !== null
    : exercise.sets.length > 0 && exercise.sets.every((set) => set.doneAt);
}
