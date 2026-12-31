import { isOnline } from '@/lib/connection';
import { AccountApiError, sessionRequest } from '../../account/data/session';
import {
  activeWorkout,
  changed,
  completedWorkouts,
  confirmWorkout,
  removalDate,
  removeWorkout,
  setSyncState,
} from './activeWorkout';
import type { CompletedWorkout, WorkoutExerciseDraft } from './workoutDraft';

// Retrying these responses with the same workout cannot succeed.
const rejected = [400, 409, 413, 422];

// Field-level validation text is written for developers.
function rejection(message: string) {
  return /\b(must|should) /.test(message)
    ? 'The server could not read this workout’s details.'
    : message;
}

export function uploadPayload(workout: CompletedWorkout) {
  return {
    id: workout.id,
    planId: workout.planId,
    sourceDayId: workout.sourceDayId,
    location: workout.location,
    startedAt: workout.startedAt,
    endedAt: workout.endedAt,
    durationSeconds: workout.durationSeconds,
    timeZone: workout.timeZone,
    exercises: workout.sections.flatMap((section) =>
      section.items
        .filter(
          (item): item is WorkoutExerciseDraft => 'sourcePlanItemId' in item,
        )
        .map((exercise, index) => ({
          id: exercise.id,
          sourcePlanItemId: exercise.sourcePlanItemId,
          exerciseId: exercise.exerciseId,
          nameSnapshot: exercise.nameSnapshot,
          muscleSnapshot: exercise.muscleSnapshot,
          sectionName: section.name,
          sectionPosition: section.position,
          position: index + 1,
          targetType: exercise.targetType,
          trackStageId: exercise.trackStageId,
          progressionTargetId: exercise.progressionTargetId,
          targetSnapshot: exercise.targetSnapshot,
          loggingMethod: exercise.loggingMethod,
          doneAt: exercise.doneAt,
          sets: exercise.sets,
        })),
    ),
  };
}

let uploading: string | null = null;
export const isUploading = (workoutId: string) => uploading === workoutId;

async function upload(userId: string) {
  const result = { synced: 0, failed: 0, removed: 0, interrupted: false };
  if (!isOnline()) return result;
  const attempted = new Set<string>();
  const due = (workout: CompletedWorkout) =>
    Boolean(workout.failedAt) && Date.now() >= removalDate(workout).getTime();
  try {
    // Read the queue again each time so a workout finished meanwhile is included.
    for (;;) {
      const workout = (await completedWorkouts(userId)).find(
        (entry) =>
          !attempted.has(entry.id) &&
          // A refused workout gets one last attempt before it is removed.
          (entry.syncStatus !== 'FAILED' || due(entry)),
      );
      if (!workout) break;
      attempted.add(workout.id);
      // Copies kept by an earlier version are already on the server.
      if (workout.syncStatus === 'SYNCED') {
        await confirmWorkout(userId, workout.id);
        continue;
      }
      uploading = workout.id;
      changed();
      try {
        await sessionRequest('/workouts', uploadPayload(workout), userId);
        await confirmWorkout(userId, workout.id);
        result.synced++;
      } catch (error) {
        // Connection, server and login problems keep the queue for later.
        if (
          !(error instanceof AccountApiError) ||
          !rejected.includes(error.status)
        ) {
          result.interrupted = true;
          break;
        }
        if (due(workout)) {
          await removeWorkout(userId, workout.id);
          result.removed++;
          continue;
        }
        await setSyncState(userId, workout.id, {
          syncStatus: 'FAILED',
          syncError: rejection(error.message),
        });
        result.failed++;
      }
    }
  } finally {
    if (uploading) {
      uploading = null;
      changed();
    }
  }
  return result;
}

const running = new Map<string, ReturnType<typeof upload>>();

export function syncWorkouts(userId: string): ReturnType<typeof upload> {
  const current = running.get(userId);
  // A reconnect during a failing run would otherwise wait for the next trigger.
  // Only the caller that started a run reports its outcome.
  if (current)
    return current.then(({ interrupted }) =>
      interrupted
        ? syncWorkouts(userId)
        : { synced: 0, failed: 0, removed: 0, interrupted },
    );
  const request = upload(userId).finally(() => running.delete(userId));
  running.set(userId, request);
  return request;
}

export async function retryWorkout(userId: string, workoutId: string) {
  await setSyncState(userId, workoutId, { syncStatus: 'PENDING' });
  changed();
  // A run already in progress may have read the queue before this change.
  await running.get(userId)?.catch(() => undefined);
  return syncWorkouts(userId);
}

export async function unsavedWorkouts(userId: string) {
  const [draft, completed] = await Promise.all([
    activeWorkout(userId),
    completedWorkouts(userId),
  ]);
  return {
    active: Boolean(draft),
    unsynced: completed.filter((workout) => workout.syncStatus !== 'SYNCED')
      .length,
  };
}
