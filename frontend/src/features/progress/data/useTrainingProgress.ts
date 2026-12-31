import { checkConnection } from '@/lib/connection';
import { useEffect, useMemo, useState } from 'react';
import { useOnlineStatus } from '@/hooks/useConnection';
import { networkFailure, savedWeek } from '../../plan/data/offlineWeek';
import {
  completedWorkouts,
  savedProgress,
  saveProgress,
  type StoredProgress,
} from '../../workout/data/activeWorkout';
import type { CompletedWorkout } from '../../workout/data/workoutDraft';
import { combineProgress, loadProgress, toStored } from './trainingProgress';

type State = 'loading' | 'ready' | 'offline' | 'failed';

export function useTrainingProgress(userId: string, today: string) {
  const online = useOnlineStatus();
  const [saved, setSaved] = useState<StoredProgress | null>(null);
  // Null until this phone's workouts have been read.
  const [phone, setPhone] = useState<CompletedWorkout[] | null>(null);
  const [planDays, setPlanDays] = useState<number | null>(null);
  const [state, setState] = useState<State>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    // Both together, so an uploaded workout never counts twice or not at all.
    const read = () =>
      void Promise.all([
        completedWorkouts(userId).catch(() => []),
        savedProgress(userId).catch(() => null),
      ]).then(([workouts, progress]) => {
        if (!active) return;
        setPhone(workouts);
        if (progress) setSaved(progress);
      });
    read();
    // A read that started before an upload would miss it.
    const reload = () => setAttempt((value) => value + 1);
    window.addEventListener('gym-workout-updated', read);
    window.addEventListener('gym-workout-uploaded', reload);
    return () => {
      active = false;
      window.removeEventListener('gym-workout-updated', read);
      window.removeEventListener('gym-workout-uploaded', reload);
    };
  }, [userId]);

  useEffect(() => {
    let active = true;
    // The downloaded plan supplies the target when the server cannot.
    void savedWeek(userId)
      .then((week) => {
        if (active) setPlanDays(week?.days.length || null);
      })
      .catch(() => undefined);
    if (!online) {
      setState('offline');
      return;
    }
    setState('loading');
    loadProgress(userId, today)
      .then((progress) => {
        if (!active) return;
        const stored = toStored(userId, today, progress);
        setSaved(stored);
        setState('ready');
        // Kept for offline mode. Showing it does not depend on saving it.
        void saveProgress(stored).catch(() => undefined);
      })
      .catch((error: unknown) => {
        if (active) setState(networkFailure(error) ? 'offline' : 'failed');
      });
    return () => {
      active = false;
    };
  }, [userId, today, online, attempt]);

  const progress = useMemo(
    () => combineProgress(today, saved, phone ?? [], planDays),
    [today, saved, phone, planDays],
  );
  return {
    ...progress,
    state,
    phoneChecked: phone !== null,
    retry: () => {
      // Reconnecting loads again by itself.
      if (online) setAttempt((value) => value + 1);
      else void checkConnection();
    },
  };
}
