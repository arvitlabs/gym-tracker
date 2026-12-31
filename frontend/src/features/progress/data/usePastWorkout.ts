import { useEffect, useState } from 'react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { AccountApiError, sessionRequest } from '../../account/data/session';
import { networkFailure } from '../../plan/data/offlineWeek';
import { completedWorkout } from '../../workout/data/activeWorkout';
import type {
  CompletedWorkout,
  RecordedWorkout,
} from '../../workout/data/workoutDraft';

type State = 'loading' | 'ready' | 'offline' | 'missing' | 'failed';

export function usePastWorkout(userId: string, workoutId: string) {
  const online = useOnlineStatus();
  const [phone, setPhone] = useState<CompletedWorkout | null>(null);
  const [workout, setWorkout] = useState<RecordedWorkout | null>(null);
  const [state, setState] = useState<State>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      setState('loading');
      // Finished workouts never change, so a copy on this phone is enough.
      const saved = await completedWorkout(userId, workoutId).catch(() => null);
      if (!active) return;
      setPhone(saved);
      if (saved) {
        setWorkout(saved);
        return setState('ready');
      }
      setWorkout(null);
      if (!online) return setState('offline');
      try {
        const loaded: RecordedWorkout = await sessionRequest(
          '/workouts/' + encodeURIComponent(workoutId),
          undefined,
          userId,
        );
        if (!active) return;
        setWorkout(loaded);
        setState('ready');
      } catch (error) {
        if (!active) return;
        const status = error instanceof AccountApiError ? error.status : 0;
        setState(
          networkFailure(error)
            ? 'offline'
            : status === 404 || status === 400
              ? 'missing'
              : 'failed',
        );
      }
    }
    void load();
    const updated = () =>
      void completedWorkout(userId, workoutId)
        .then((value) => {
          if (active && value) setPhone(value);
        })
        .catch(() => undefined);
    window.addEventListener('gym-workout-updated', updated);
    return () => {
      active = false;
      window.removeEventListener('gym-workout-updated', updated);
    };
  }, [userId, workoutId, online, attempt]);

  return {
    workout,
    // Shown while the workout has not reached the account.
    waiting: phone && phone.syncStatus !== 'SYNCED' ? phone : null,
    state,
    retry: () => setAttempt((value) => value + 1),
  };
}
