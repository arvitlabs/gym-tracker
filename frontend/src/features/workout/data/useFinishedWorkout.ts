import { checkConnection } from '@/lib/connection';
import { useEffect, useRef, useState } from 'react';
import { useOnlineStatus } from '@/hooks/useConnection';
import { AccountApiError, sessionRequest } from '../../account/data/session';
import { networkFailure } from '../../plan/data/offlineWeek';
import { completedWorkout } from './activeWorkout';
import type { CompletedWorkout, RecordedWorkout } from './workoutDraft';

type State = 'loading' | 'ready' | 'offline' | 'missing' | 'failed';

export function useFinishedWorkout(userId: string, workoutId: string) {
  const online = useOnlineStatus();
  const [phone, setPhone] = useState<CompletedWorkout | null>(null);
  const [workout, setWorkout] = useState<RecordedWorkout | null>(null);
  const [state, setState] = useState<State>('loading');
  const [attempt, setAttempt] = useState(0);
  const loaded = useRef('');

  useEffect(() => {
    let active = true;
    const key = userId + ':' + workoutId;
    async function load() {
      // Finished workouts never change, so one read is enough.
      if (loaded.current === key) return;
      setState('loading');
      const saved = await completedWorkout(userId, workoutId).catch(() => null);
      if (!active) return;
      setPhone(saved);
      if (saved) {
        loaded.current = key;
        setWorkout(saved);
        return setState('ready');
      }
      setWorkout(null);
      if (!online) return setState('offline');
      try {
        const copy: RecordedWorkout = await sessionRequest(
          '/workouts/' + encodeURIComponent(workoutId),
          undefined,
          userId,
        );
        if (!active) return;
        loaded.current = key;
        setWorkout(copy);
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
          if (active) setPhone(value);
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
    retry: () => {
      // Reconnecting loads again by itself.
      if (online) setAttempt((value) => value + 1);
      else void checkConnection();
    },
  };
}
