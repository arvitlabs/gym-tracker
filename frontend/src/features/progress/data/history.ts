import { sessionRequest } from '../../account/data/session';
import type { CompletedWorkout } from '../../workout/data/workoutDraft';
import { mainResults } from '../../workout/data/workoutSummary';

export type HistoryEntry = {
  id: string;
  focus: string;
  startedAt: string;
  timeZone: string;
  durationSeconds: number;
  mainExercises: number;
  completed: number;
  targetsHit: number;
  /** Set while the workout exists only on this phone. */
  upload?: 'PENDING' | 'FAILED';
};
export type HistoryPage = { workouts: HistoryEntry[]; next: string | null };

export function loadHistory(
  userId: string,
  before?: string,
): Promise<HistoryPage> {
  return sessionRequest(
    '/workouts' + (before ? '?before=' + encodeURIComponent(before) : ''),
    undefined,
    userId,
  );
}

function fromPhone(workout: CompletedWorkout): HistoryEntry {
  return {
    id: workout.id,
    focus: workout.focus,
    startedAt: workout.startedAt,
    timeZone: workout.timeZone,
    durationSeconds: workout.durationSeconds,
    ...mainResults(workout),
    upload: workout.syncStatus === 'SYNCED' ? undefined : workout.syncStatus,
  };
}

/** Each workout once, newest first. The server copy wins when both exist. */
export function mergeHistory(
  server: HistoryPage | null,
  phone: CompletedWorkout[],
) {
  const loaded = server?.workouts ?? [];
  const known = new Set(loaded.map((entry) => entry.id));
  const oldest = loaded.at(-1)?.startedAt ?? '';
  const local = phone.filter(
    (workout) =>
      !known.has(workout.id) &&
      // An uploaded workout older than the loaded pages arrives with its page.
      (workout.syncStatus !== 'SYNCED' ||
        !server?.next ||
        workout.startedAt > oldest),
  );
  return [...loaded, ...local.map(fromPhone)].sort(
    (a, b) =>
      b.startedAt.localeCompare(a.startedAt) || b.id.localeCompare(a.id),
  );
}
