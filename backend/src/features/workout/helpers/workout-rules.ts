import { createHash } from 'node:crypto';
import type {
  UploadWorkoutDto,
  WorkoutExerciseDto,
} from '../dto/upload-workout.dto';

const day = 86400000;

function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([key, entry]) => [key, sorted(entry)]),
    );
  return value;
}

// Key order must not turn an identical retry into a conflict.
export function payloadHash(workout: UploadWorkoutDto) {
  return createHash('sha256')
    .update(JSON.stringify(sorted(workout)))
    .digest('hex');
}

/** The calendar date of a completion time where the workout was started. */
export function activityDate(doneAt: string | null, timeZone: string) {
  if (!doneAt) return null;
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    calendar: 'gregory',
    numberingSystem: 'latn',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(doneAt));
  const part = (type: string) => parts.find((p) => p.type === type)!.value;
  return new Date(`${part('year')}-${part('month')}-${part('day')}T00:00:00Z`);
}

export type TargetSet = { reps: number; weightKg: string | null };

/** Targets shown at Start, or null when the snapshot has no usable rep target. */
export function snapshotTargets(
  exercise: Pick<WorkoutExerciseDto, 'targetSnapshot' | 'loggingMethod'>,
): TargetSet[] | null {
  const dose = exercise.targetSnapshot;
  if (!dose || exercise.loggingMethod === 'DONE_ONLY') return null;
  const count = dose.sets ?? 1;
  if (
    !Array.isArray(dose.targetSets) &&
    !(Number.isInteger(count) && Number(count) >= 1 && Number(count) <= 30)
  )
    return null;
  const rows: unknown[] = Array.isArray(dose.targetSets)
    ? dose.targetSets
    : Array.from({ length: Number(count) }, () => ({
        reps: dose.reps ?? dose.repMin,
        weightKg: dose.weightKg,
      }));
  if (!rows.length || rows.length > 30) return null;
  const targets: TargetSet[] = [];
  for (const row of rows) {
    if (!row || typeof row !== 'object') return null;
    const { reps, weightKg } = row as { reps?: unknown; weightKg?: unknown };
    if (!Number.isInteger(reps) || Number(reps) < 1 || Number(reps) > 1000)
      return null;
    const weight =
      exercise.loggingMethod === 'REPS_WEIGHT' ? (weightKg ?? null) : null;
    if (
      weight !== null &&
      (typeof weight !== 'string' ||
        !/^(?:0|[1-9]\d{0,4})(?:\.\d{1,2})?$/.test(weight))
    )
      return null;
    targets.push({ reps: Number(reps), weightKg: weight });
  }
  return targets;
}

/** Credit depends on how many target sets were logged, not on reps or weight. */
export function earnsCredit(exercise: WorkoutExerciseDto) {
  if (exercise.sectionName !== 'MAIN') return false;
  const targets = snapshotTargets(exercise);
  return (
    targets !== null &&
    exercise.sets.filter((set) => set.doneAt).length >= targets.length
  );
}

/** Checks that need several fields at once. Returns a reason when invalid. */
export function activityError(workout: UploadWorkoutDto, now = Date.now()) {
  const started = Date.parse(workout.startedAt);
  const ended = Date.parse(workout.endedAt);
  if (ended < started) return 'The workout ends before it starts.';
  if (ended > now + day)
    return 'The workout is dated in the future. Check your phone’s date.';
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: workout.timeZone });
  } catch {
    return 'The workout time zone is not recognized.';
  }
  const outside = (time: string | null) =>
    time !== null && (Date.parse(time) < started || Date.parse(time) > ended);
  const ids = new Set<string>();
  const slots = new Set<string>();
  const items = new Set<string>();
  let sets = 0;
  for (const exercise of workout.exercises) {
    ids.add(exercise.id);
    items.add(exercise.sourcePlanItemId);
    slots.add(exercise.sectionPosition + ':' + exercise.position);
    if (JSON.stringify(exercise.targetSnapshot).length > 8000)
      return 'An exercise target is too large.';
    if (outside(exercise.doneAt))
      return 'An exercise was completed outside the workout.';
    const method = exercise.loggingMethod;
    if (method === 'DONE_ONLY') {
      if (exercise.sets.length) return 'A completion-only exercise has sets.';
      continue;
    }
    if (exercise.sectionName !== 'MAIN')
      return 'Warm-up and cool-down exercises record completion only.';
    for (const [index, set] of exercise.sets.entries()) {
      ids.add(set.id);
      sets++;
      if (set.position !== index + 1) return 'Sets are out of order.';
      if (outside(set.doneAt)) return 'A set was logged outside the workout.';
      if (
        method === 'REPS' &&
        (set.targetWeightKg !== null || set.actualWeightKg !== null)
      )
        return 'A reps-only exercise has a weight.';
      if (
        set.doneAt &&
        (set.actualReps === null ||
          (method === 'REPS_WEIGHT' && set.actualWeightKg === null))
      )
        return 'A logged set is missing its reps or weight.';
    }
    const complete =
      exercise.sets.length > 0 && exercise.sets.every((set) => set.doneAt);
    if (complete !== (exercise.doneAt !== null))
      return 'An exercise’s completion does not match its sets.';
  }
  const count = workout.exercises.length;
  if (ids.size !== count + sets || items.size !== count || slots.size !== count)
    return 'The workout has duplicate entries.';
  return null;
}
