import { isOnline } from '@/lib/connection';
import { sessionRequest } from '../../account/data/session';

export type TargetSet = { reps: number; weightKg: number | null };
export type ExerciseTarget = {
  id: string;
  sessionsToStay: number;
  sessions: number;
  sets: TargetSet[];
};
export type ExerciseProgression = {
  exerciseId: string;
  name: string;
  targetType: string;
  defaults: { sets: number; reps: number };
  version: number;
  currentTargetId: string;
  targets: ExerciseTarget[];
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
      moveOn: { sessions: number; weeks: number } | null;
    }[];
  } | null;
};
const endpoint = (itemId: string) =>
  '/plans/active/items/' + encodeURIComponent(itemId);
export function loadProgression(
  userId: string,
  itemId: string,
): Promise<ExerciseProgression> {
  return sessionRequest(endpoint(itemId) + '/progression', undefined, userId);
}
export function saveProgression(
  userId: string,
  itemId: string,
  value: ExerciseProgression,
) {
  if (!isOnline()) throw new Error('Connect to save exercise progression.');
  return sessionRequest(
    endpoint(itemId) + '/progression',
    {
      exerciseId: value.exerciseId,
      version: value.version,
      currentTargetId: value.currentTargetId,
      targets: value.targets.map((target) => ({
        id: target.id,
        sessionsToStay: target.sessionsToStay,
        sets: target.sets,
      })),
    },
    userId,
  );
}
export function advanceExercise(
  userId: string,
  itemId: string,
  trackId: string,
  position: number,
) {
  if (!isOnline()) throw new Error('Connect to change exercise stages.');
  return sessionRequest(
    endpoint(itemId) + '/advance',
    { trackId, position },
    userId,
  );
}
