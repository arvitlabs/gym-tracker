import { isOnline } from '@/lib/connection';
import Dexie, { type EntityTable } from 'dexie';
import { AccountApiError } from '../../account/data/session';
import {
  loadProgression,
  saveProgression,
} from '../../plan/data/exerciseProgression';
import {
  moveDay,
  networkFailure,
  readSchedule,
} from '../../plan/data/offlineWeek';
import { hasProgression, type Movement, type Week } from '../../plan/data/week';
import {
  createWorkoutDraft,
  draftExercise,
  hasActivity,
  maxReps,
  maxSets,
  workoutExerciseDone,
  type CompletedWorkout,
  type WorkoutDraft,
  type WorkoutExerciseDraft,
} from './workoutDraft';
import { localDate, workoutDays } from './workoutSummary';

type StoredDraft = { userId: string; draft: WorkoutDraft };
type StoredCompleted = {
  key: string;
  userId: string;
  workout: CompletedWorkout;
};
/** The last progress from the server, plus workouts uploaded since. */
export type StoredProgress = {
  userId: string;
  /** Monday of the week the targets belong to. */
  week: string;
  days: string[];
  weekTarget: number | null;
  monthTarget: number | null;
  lastWeekTarget: number | null;
  finished: { id: string; sourceDayId: string; date: string }[];
  /** Plan days done in that week. Missing in progress saved before GT-10. */
  done?: string[];
};
const db = new Dexie('gym-tracker-workouts') as Dexie & {
  drafts: EntityTable<StoredDraft, 'userId'>;
  completed: EntityTable<StoredCompleted, 'key'>;
  progress: EntityTable<StoredProgress, 'userId'>;
};
db.version(1).stores({ drafts: 'userId' });
db.version(2).stores({ drafts: 'userId', completed: 'key, userId' });
db.version(3).stores({
  drafts: 'userId',
  completed: 'key, userId',
  progress: 'userId',
});

export function changed() {
  window.dispatchEvent(new Event('gym-workout-updated'));
}

// A corrected phone clock must not place activity before the workout started.
function stamp(draft: WorkoutDraft, ...times: (string | null)[]) {
  return new Date(
    Math.max(
      Date.now(),
      ...[draft.startedAt, ...times].flatMap((time) =>
        time ? Date.parse(time) : [],
      ),
    ),
  ).toISOString();
}

export async function activeWorkout(userId: string) {
  return (await db.drafts.get(userId))?.draft ?? null;
}

export async function completedWorkout(userId: string, workoutId: string) {
  return (await db.completed.get(`${userId}:${workoutId}`))?.workout ?? null;
}

/** The draft as a finished workout that waits for its upload. */
function finished(draft: WorkoutDraft, activeMs: number): CompletedWorkout {
  const durationMs = Math.max(draft.activeMs, activeMs);
  return {
    ...draft,
    activeMs: durationMs,
    endedAt: stamp(
      draft,
      ...draft.sections
        .flatMap((section) => section.items)
        .flatMap((item) =>
          'sets' in item
            ? [item.doneAt, ...item.sets.map((set) => set.doneAt)]
            : [],
        ),
    ),
    durationSeconds: Math.floor(durationMs / 1000),
    syncStatus: 'PENDING',
  };
}

export async function finishWorkout(
  userId: string,
  workoutId: string,
  activeMs: number,
) {
  if (!Number.isFinite(activeMs) || activeMs < 0)
    throw new Error('Workout time is invalid.');
  const completed = await db.transaction(
    'rw',
    db.drafts,
    db.completed,
    async () => {
      const key = `${userId}:${workoutId}`;
      const existing = await db.completed.get(key);
      if (existing) return existing.workout;
      const saved = await db.drafts.get(userId);
      if (!saved || saved.draft.id !== workoutId)
        throw new Error('This workout is no longer active.');
      const workout = finished(saved.draft, activeMs);
      await db.completed.put({ key, userId, workout });
      await db.drafts.delete(userId);
      return workout;
    },
  );
  changed();
  window.dispatchEvent(new Event('gym-workout-finished'));
  return completed;
}

/** Save the default target of an exercise that has none yet. */
async function ensureTarget(userId: string, section: string, item: Movement) {
  if (item.targetId || !hasProgression(section, item.exercise.targetType))
    return;
  const progression = await loadProgression(userId, item.id);
  if (progression.version !== 0) return;
  try {
    await saveProgression(userId, item.id, progression);
  } catch (error) {
    if (!(error instanceof AccountApiError) || error.status !== 409)
      throw error;
    // Another start may have created the default. The fresh week read selects it.
  }
}

async function ensureTargets(userId: string, week: Week, dayId: string) {
  const day = week.days.find((entry) => entry.id === dayId);
  if (!day) throw new Error('Your scheduled workout changed. Refresh Today.');
  const seen = new Set<string>();
  for (const section of day.sections)
    for (const item of section.items) {
      if (!('exercise' in item) || seen.has(item.exercise.id)) continue;
      // Only main exercises have targets, so a warm-up must not hide one.
      if (section.name === 'MAIN') seen.add(item.exercise.id);
      await ensureTarget(userId, section.name, item);
    }
}

function plannedItem(week: Week | undefined, itemId: string) {
  for (const day of week?.days ?? [])
    for (const section of day.sections)
      for (const item of section.items)
        if ('exercise' in item && item.id === itemId)
          return { section: section.name, item };
  return null;
}

/** The running workout's exercise for a plan item, and whether it has activity. */
export async function workoutExercise(userId: string, itemId: string) {
  const draft = await activeWorkout(userId);
  const exercise = draft?.sections
    .flatMap((section) => section.items)
    .find(
      (item): item is WorkoutExerciseDraft =>
        'sourcePlanItemId' in item && item.sourcePlanItemId === itemId,
    );
  return exercise ? { exercise, logged: hasActivity(exercise) } : null;
}

/**
 * Use a newly chosen exercise stage in the running workout. An exercise with
 * logged sets stays, and the new stage applies from the next workout.
 */
export async function applyNewStage(userId: string, itemId: string) {
  let week = (await readSchedule(userId, 'reconcile'))?.week;
  let planned = plannedItem(week, itemId);
  if (planned && !planned.item.targetId) {
    await ensureTarget(userId, planned.section, planned.item);
    week = (await readSchedule(userId, 'reconcile'))?.week;
    planned = plannedItem(week, itemId);
  }
  if (!planned) throw new Error('Exercise not found in your active plan.');
  const { section, item } = planned;
  const replaced = await db.transaction('rw', db.drafts, async () => {
    const saved = await db.drafts.get(userId);
    for (const { items } of saved?.draft.sections ?? []) {
      const index = items.findIndex(
        (entry) =>
          'sourcePlanItemId' in entry && entry.sourcePlanItemId === itemId,
      );
      const current = items[index];
      if (!current || 'cue' in current) continue;
      if (hasActivity(current)) return false;
      // The same ID keeps the user's place in the workout.
      items[index] = { ...draftExercise(section, item), id: current.id };
      await db.drafts.put(saved!);
      return true;
    }
    return false;
  });
  if (replaced) changed();
  return replaced;
}

const scheduleChanged =
  'Your schedule changed. Check today’s workout and try again.';

/** The week to start from. Falls back to the saved one without a connection. */
async function startableWeek(userId: string) {
  const online = isOnline();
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
  return { week: result.week, online: online && !result.offline };
}

function plannedDay(week: Week, dayId: string, weekday: string) {
  const day = week.days.find((entry) => entry.weekday === weekday);
  if (day?.id !== dayId) throw new Error(scheduleChanged);
  return day;
}

type StartOptions = {
  /** Move the workout to this weekday first, swapping with its workout. */
  move?: { to: string; swapWith: string | null };
  /** The running workout to replace, saved to history or discarded. */
  replace?: { id: string; keep: boolean };
};

/**
 * Start the plan day shown on a weekday. A running workout is resumed unless
 * it is replaced, and it is replaced only once the new workout is ready.
 */
export async function startWorkout(
  userId: string,
  dayId: string,
  weekday: string,
  { move, replace }: StartOptions = {},
) {
  const existing = await activeWorkout(userId);
  if (existing && !replace) return existing;
  let current = await startableWeek(userId);
  let day = plannedDay(current.week, dayId, weekday);
  if (current.week.location && current.week.location !== 'GYM')
    throw new Error('Home workouts are not available yet.');
  if (move) {
    const { to, swapWith } = move;
    const displaced = current.week.days.find((entry) => entry.weekday === to);
    if ((displaced?.id ?? null) !== swapWith) throw new Error(scheduleChanged);
    try {
      await moveDay(userId, {
        requestId: crypto.randomUUID(),
        planId: current.week.planId,
        version: current.week.version,
        from: weekday,
        to,
        dayId,
        targetDayId: swapWith,
      });
    } catch (error) {
      if (error instanceof AccountApiError && [404, 409].includes(error.status))
        throw new Error(scheduleChanged, { cause: error });
      throw error;
    }
    weekday = to;
    current = await startableWeek(userId);
    day = plannedDay(current.week, dayId, weekday);
  }
  if (current.online) {
    await ensureTargets(userId, current.week, dayId);
    const refreshed = await readSchedule(userId, 'reconcile');
    if (!refreshed?.week || refreshed.conflict)
      throw new Error('Could not confirm your current workout. Try again.');
    current.week = refreshed.week;
    day = plannedDay(current.week, dayId, weekday);
  }
  // Ask the browser not to evict workouts that exist only on this phone.
  void navigator.storage?.persist?.().catch(() => false);
  const draft = createWorkoutDraft(userId, current.week, day);
  const stored = await db.transaction(
    'rw',
    db.drafts,
    db.completed,
    async () => {
      const found = (await db.drafts.get(userId))?.draft;
      if (found && !replace) return found;
      if (replace && found?.id !== replace.id)
        throw new Error('Your running workout changed. Try again.');
      if (found && replace?.keep)
        await db.completed.put({
          key: `${userId}:${found.id}`,
          userId,
          workout: finished(found, found.activeMs),
        });
      await db.drafts.put({ userId, draft });
      return draft;
    },
  );
  changed();
  if (replace?.keep) window.dispatchEvent(new Event('gym-workout-finished'));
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
  edit: (exercise: WorkoutExerciseDraft, now: string) => void,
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
    edit(exercise, stamp(saved.draft));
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
  return editExercise(userId, workoutId, exerciseId, (exercise, now) => {
    if (exercise.loggingMethod === 'DONE_ONLY')
      throw new Error('This movement uses completion only.');
    const set = exercise.sets.find((entry) => entry.id === setId);
    if (!set) throw new Error('Set not found in this workout.');
    if (
      values.reps !== null &&
      (!Number.isSafeInteger(values.reps) || values.reps < 1)
    )
      throw new Error('Enter a whole number of reps above zero.');
    if (values.reps !== null && values.reps > maxReps)
      throw new Error(`Enter ${maxReps} reps or fewer.`);
    if (
      values.weightKg !== null &&
      !/^(?:0|[1-9]\d{0,4})(?:\.\d{1,2})?$/.test(values.weightKg)
    )
      throw new Error('Enter a weight from 0 to 99999.99 kg.');
    const incomplete =
      values.reps === null ||
      (exercise.loggingMethod === 'REPS_WEIGHT' && values.weightKg === null);
    if (completion === 'log' && incomplete)
      throw new Error('Enter the actual reps and weight before logging.');
    set.actualReps = values.reps;
    set.actualWeightKg =
      exercise.loggingMethod === 'REPS_WEIGHT' ? values.weightKg : null;
    set.doneAt =
      completion === 'log'
        ? now
        : completion === 'unlog' || incomplete
          ? null
          : set.doneAt;
    exercise.doneAt = workoutExerciseDone(exercise)
      ? (exercise.doneAt ?? now)
      : null;
  });
}

export async function toggleWorkoutItem(
  userId: string,
  workoutId: string,
  exerciseId: string,
) {
  return editExercise(userId, workoutId, exerciseId, (exercise, now) => {
    if (exercise.loggingMethod !== 'DONE_ONLY')
      throw new Error('Log this exercise by set.');
    exercise.doneAt = exercise.doneAt ? null : now;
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
    if (exercise.sets.length >= maxSets)
      throw new Error(`An exercise can have up to ${maxSets} sets.`);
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
  return editExercise(userId, workoutId, exerciseId, (exercise, now) => {
    const index = exercise.sets.findIndex((set) => set.id === setId);
    if (index < 0) throw new Error('Set not found in this workout.');
    exercise.sets.splice(index, 1);
    exercise.sets.forEach((set, position) => {
      set.position = position + 1;
    });
    exercise.doneAt = workoutExerciseDone(exercise)
      ? (exercise.doneAt ?? now)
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

export async function completedWorkouts(userId: string) {
  const rows = await db.completed.where('userId').equals(userId).toArray();
  return rows
    .map((row) => row.workout)
    .sort((a, b) => a.endedAt.localeCompare(b.endedAt));
}

const dayMs = 86400000;
const keptMs = 14 * dayMs;

/**
 * When a workout that never uploaded may leave the phone: 14 days after it was
 * finished, and at least a day after the server first refused it.
 */
export function removalDate({ endedAt, failedAt }: CompletedWorkout) {
  return new Date(
    Math.max(
      Date.parse(endedAt) + keptMs,
      failedAt ? Date.parse(failedAt) + dayMs : 0,
    ),
  );
}

export async function setSyncState(
  userId: string,
  workoutId: string,
  state: Pick<CompletedWorkout, 'syncStatus' | 'syncError'>,
) {
  await db.transaction('rw', db.completed, async () => {
    const row = await db.completed.get(`${userId}:${workoutId}`);
    if (!row) return;
    const { workout } = row;
    await db.completed.put({
      ...row,
      workout: {
        ...workout,
        syncError: undefined,
        ...state,
        failedAt:
          state.syncStatus === 'FAILED'
            ? (workout.failedAt ?? new Date().toISOString())
            : workout.failedAt,
      },
    });
  });
}

export async function removeWorkout(userId: string, workoutId: string) {
  await db.completed.delete(`${userId}:${workoutId}`);
}

export async function savedProgress(userId: string) {
  return (await db.progress.get(userId)) ?? null;
}

export async function saveProgress(progress: StoredProgress) {
  await db.progress.put(progress);
}

const inWeek = (date: string, monday: string) => {
  const days = (Date.parse(date) - Date.parse(monday)) / dayMs;
  return days >= 0 && days < 7;
};

/**
 * The server has this workout, so its copy leaves the phone. Its days stay in
 * the saved progress, or offline counts would drop until the next read.
 */
export async function confirmWorkout(userId: string, workoutId: string) {
  await db.transaction('rw', db.completed, db.progress, async () => {
    const key = `${userId}:${workoutId}`;
    const row = await db.completed.get(key);
    if (!row) return;
    const saved = await db.progress.get(userId);
    const days = workoutDays(row.workout);
    if (saved)
      await db.progress.put({
        ...saved,
        days: [...new Set([...saved.days, ...days])],
        finished: [
          ...saved.finished.filter(({ id }) => id !== workoutId),
          {
            id: workoutId,
            sourceDayId: row.workout.sourceDayId,
            date: localDate(row.workout.endedAt),
          },
        ],
        done: [
          ...(saved.done ?? []),
          ...(days.some((day) => inWeek(day, saved.week))
            ? [row.workout.sourceDayId]
            : []),
        ],
      });
    await db.completed.delete(key);
  });
  window.dispatchEvent(new Event('gym-workout-uploaded'));
}
