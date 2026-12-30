import { useEffect, useMemo, useState } from 'react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { networkFailure, savedWeek } from '../../plan/data/offlineWeek';
import { completedWorkouts } from '../../workout/data/activeWorkout';
import type { CompletedWorkout } from '../../workout/data/workoutDraft';
import {
  combineProgress,
  loadProgress,
  type ServerProgress,
} from './trainingProgress';

type State = 'loading' | 'ready' | 'offline' | 'failed';

export function useTrainingProgress(userId: string, today: string) {
  const online = useOnlineStatus();
  const [server, setServer] = useState<ServerProgress | null>(null);
  // Null until this phone's workouts have been read.
  const [phone, setPhone] = useState<CompletedWorkout[] | null>(null);
  const [planDays, setPlanDays] = useState<number | null>(null);
  const [state, setState] = useState<State>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const read = () =>
      void completedWorkouts(userId)
        .catch(() => [])
        .then((workouts) => {
          if (active) setPhone(workouts);
        });
    read();
    window.addEventListener('gym-workout-updated', read);
    return () => {
      active = false;
      window.removeEventListener('gym-workout-updated', read);
    };
  }, [userId]);

  useEffect(() => {
    let active = true;
    setServer(null);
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
        setServer(progress);
        setState('ready');
      })
      .catch((error: unknown) => {
        if (active) setState(networkFailure(error) ? 'offline' : 'failed');
      });
    return () => {
      active = false;
    };
  }, [userId, today, online, attempt]);

  const progress = useMemo(
    () => combineProgress(today, server, phone ?? [], planDays),
    [today, server, phone, planDays],
  );
  return {
    ...progress,
    state,
    phoneChecked: phone !== null,
    retry: () => setAttempt((value) => value + 1),
  };
}
