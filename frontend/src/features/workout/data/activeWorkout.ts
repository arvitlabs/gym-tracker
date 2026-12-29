import Dexie, { type EntityTable } from 'dexie';
import { AccountApiError } from '../../account/data/session';
import {
  loadProgression,
  saveProgression,
} from '../../plan/data/exerciseProgression';
import { networkFailure, readSchedule } from '../../plan/data/offlineWeek';
import type { Week } from '../../plan/data/week';
import { createWorkoutDraft, type WorkoutDraft } from './workoutDraft';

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

export async function discardWorkout(userId: string, id: string) {
  await db.transaction('rw', db.drafts, async () => {
    const saved = await db.drafts.get(userId);
    if (saved?.draft.id === id) await db.drafts.delete(userId);
  });
  changed();
}
