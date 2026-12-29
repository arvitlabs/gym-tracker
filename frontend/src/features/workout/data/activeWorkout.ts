import Dexie, { type EntityTable } from 'dexie';
import { AccountApiError } from '../../account/data/session';
import {
  loadProgression,
  saveProgression,
} from '../../plan/data/exerciseProgression';
import { networkFailure, readSchedule } from '../../plan/data/offlineWeek';
import type { Week } from '../../plan/data/week';
import {
  createWorkoutDraft,
  workoutExerciseDone,
  type WorkoutDraft,
  type WorkoutExerciseDraft,
} from './workoutDraft';

type StoredDraft = { userId: string; draft: WorkoutDraft };
const db = new Dexie('gym-tracker-workouts') as Dexie & {
  drafts: EntityTable<StoredDraft, 'userId'>;
};
db.version(1).stores({ drafts: 'userId' });

function changed() {
  window.dispatchEvent(new Event('gym-workout-updated'));
}

export async function activeWorkout(userId: string) {
  return (await db.drafts.get(userId))?.draft ?? null;
}

async function ensureTargets(userId: string, week: Week, dayId: string) {
  const day = week.days.find((entry) => entry.id === dayId);
  if (!day) throw new Error('Your scheduled workout changed. Refresh Today.');
  const seen = new Set<string>();
  for (const section of day.sections) {
    if (section.name !== 'MAIN') continue;
    for (const item of section.items) {
      if (
        !('exercise' in item) ||
        item.targetId ||
        !['WEIGHT_REPS', 'REPS', 'REPS_PER_SIDE'].includes(
          item.exercise.targetType ?? '',
        ) ||
        seen.has(item.exercise.id)
      )
        continue;
      seen.add(item.exercise.id);
      const progression = await loadProgression(userId, item.id);
      if (progression.version !== 0) continue;
      try {
        await saveProgression(userId, item.id, progression);
      } catch (error) {
        if (!(error instanceof AccountApiError) || error.status !== 409)
          throw error;
        // Another start may have created the default. The fresh week read below selects it.
      }
    }
  }
}

export async function startWorkout(
  userId: string,
  expectedDayId: string,
  weekday: string,
) {
  const existing = await activeWorkout(userId);
  if (existing) return existing;
  const online = navigator.onLine;
  let result;
  try {
    result = await readSchedule(userId, online ? 'reconcile' : 'open');
  } catch (error) {
    if (!online || !networkFailure(error)) throw error;
    result = await readSchedule(userId, 'open');
  }
  if (!result?.week)
    throw new Error('Open your plan before starting a workout.');
  if (result.conflict)
    throw new Error(
      'Your saved schedule changed. Review your week before starting.',
    );
  const week = result.week;
  const day = week.days.find((entry) => entry.weekday === weekday);
  if (!day || day.id !== expectedDayId)
    throw new Error('Your scheduled workout changed. Refresh Today.');
  if (week.location && week.location !== 'GYM')
    throw new Error('Home workouts are not available yet.');
  if (online && !result.offline) await ensureTargets(userId, week, day.id);
  const refreshed =
    online && !result.offline
      ? await readSchedule(userId, 'reconcile')
      : result;
  if (!refreshed?.week || refreshed.conflict)
    throw new Error('Could not confirm your current workout. Try again.');
  const latest = refreshed.week;
  const current = latest.days.find((entry) => entry.weekday === weekday);
  if (!current || current.id !== expectedDayId)
    throw new Error('Your scheduled workout changed. Refresh Today.');
  const draft = createWorkoutDraft(userId, latest, current);
  const stored = await db.transaction('rw', db.drafts, async () => {
    const found = await db.drafts.get(userId);
    if (found) return found.draft;
    await db.drafts.put({ userId, draft });
    return draft;
  });
  changed();
  return stored;
}

export async function saveActiveDuration(
  userId: string,
  id: string,
  activeMs: number,
) {
  await db.transaction('rw', db.drafts, async () => {
    const saved = await db.drafts.get(userId);
    if (!saved || saved.draft.id !== id || activeMs < saved.draft.activeMs)
      return;
    saved.draft.activeMs = activeMs;
    await db.drafts.put(saved);
  });
}

export async function selectWorkoutExercise(
  userId: string,
  workoutId: string,
  exerciseId: string,
) {
  await db.transaction('rw', db.drafts, async () => {
    const saved = await db.drafts.get(userId);
    if (!saved || saved.draft.id !== workoutId)
      throw new Error('This workout is no longer active.');
    const exists = saved.draft.sections.some((section) =>
      section.items.some(
        (item) => 'sourcePlanItemId' in item && item.id === exerciseId,
      ),
    );
    if (!exists) throw new Error('Exercise not found in this workout.');
    saved.draft.currentExerciseId = exerciseId;
    await db.drafts.put(saved);
  });
  changed();
}

async function editExercise(
  userId: string,
  workoutId: string,
  exerciseId: string,
  edit: (exercise: WorkoutExerciseDraft) => void,
) {
  const updated = await db.transaction('rw', db.drafts, async () => {
    const saved = await db.drafts.get(userId);
    if (!saved || saved.draft.id !== workoutId)
      throw new Error('This workout is no longer active.');
    const exercise = saved.draft.sections
      .flatMap((section) => section.items)
      .find(
        (item): item is WorkoutExerciseDraft =>
          'sourcePlanItemId' in item && item.id === exerciseId,
      );
    if (!exercise) throw new Error('Exercise not found in this workout.');
    edit(exercise);
    await db.drafts.put(saved);
    return saved.draft;
  });
  changed();
  return updated;
}

export async function saveWorkoutSet(
  userId: string,
  workoutId: string,
  exerciseId: string,
  setId: string,
  values: { reps: number | null; weightKg: string | null },
  completion?: 'log' | 'unlog',
) {
  return editExercise(userId, workoutId, exerciseId, (exercise) => {
    if (exercise.loggingMethod === 'DONE_ONLY')
      throw new Error('This movement uses completion only.');
    const set = exercise.sets.find((entry) => entry.id === setId);
    if (!set) throw new Error('Set not found in this workout.');
    if (
      values.reps !== null &&
      (!Number.isSafeInteger(values.reps) || values.reps < 1)
    )
      throw new Error('Enter a whole number of reps above zero.');
    if (
      values.weightKg !== null &&
      !/^(?:0|[1-9]\d{0,4})(?:\.\d{1,2})?$/.test(values.weightKg)
    )
      throw new Error('Enter a weight from 0 to 99999.99 kg.');
    if (
      completion === 'log' &&
      (values.reps === null ||
        (exercise.loggingMethod === 'REPS_WEIGHT' && values.weightKg === null))
    )
      throw new Error('Enter the actual reps and weight before logging.');
    set.actualReps = values.reps;
    set.actualWeightKg =
      exercise.loggingMethod === 'REPS_WEIGHT' ? values.weightKg : null;
    set.doneAt =
      completion === 'log'
        ? new Date().toISOString()
        : completion === 'unlog'
          ? null
          : set.doneAt;
    exercise.doneAt = workoutExerciseDone(exercise)
      ? (exercise.doneAt ?? new Date().toISOString())
      : null;
  });
}

export async function toggleWorkoutItem(
  userId: string,
  workoutId: string,
  exerciseId: string,
) {
  return editExercise(userId, workoutId, exerciseId, (exercise) => {
    if (exercise.loggingMethod !== 'DONE_ONLY')
      throw new Error('Log this exercise by set.');
    exercise.doneAt = exercise.doneAt ? null : new Date().toISOString();
  });
}

export async function addWorkoutSet(
  userId: string,
  workoutId: string,
  exerciseId: string,
) {
  return editExercise(userId, workoutId, exerciseId, (exercise) => {
    if (exercise.loggingMethod === 'DONE_ONLY')
      throw new Error('This movement uses completion only.');
    const last = exercise.sets.at(-1);
    exercise.sets.push({
      id: crypto.randomUUID(),
      position: exercise.sets.length + 1,
      targetReps: last?.targetReps ?? null,
      targetWeightKg: last?.targetWeightKg ?? null,
      actualReps: null,
      actualWeightKg: null,
      doneAt: null,
    });
    exercise.doneAt = null;
  });
}

export async function removeWorkoutSet(
  userId: string,
  workoutId: string,
  exerciseId: string,
  setId: string,
) {
  return editExercise(userId, workoutId, exerciseId, (exercise) => {
    const index = exercise.sets.findIndex((set) => set.id === setId);
    if (index < 0) throw new Error('Set not found in this workout.');
    exercise.sets.splice(index, 1);
    exercise.sets.forEach((set, position) => {
      set.position = position + 1;
    });
    exercise.doneAt = workoutExerciseDone(exercise)
      ? (exercise.doneAt ?? new Date().toISOString())
      : null;
  });
}

export async function discardWorkout(userId: string, id: string) {
  await db.transaction('rw', db.drafts, async () => {
    const saved = await db.drafts.get(userId);
    if (saved?.draft.id === id) await db.drafts.delete(userId);
  });
  changed();
}
