import { checkConnection } from '@/lib/connection';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useOnlineStatus } from '@/hooks/useConnection';
import { networkFailure } from '../../plan/data/offlineWeek';
import { completedWorkouts } from '../../workout/data/activeWorkout';
import type { CompletedWorkout } from '../../workout/data/workoutDraft';
import { loadHistory, mergeHistory, type HistoryPage } from './history';

type State = 'loading' | 'ready' | 'offline' | 'failed';

export function useWorkoutHistory(userId: string) {
  const online = useOnlineStatus();
  const [server, setServer] = useState<HistoryPage | null>(null);
  const [phone, setPhone] = useState<CompletedWorkout[]>([]);
  const [state, setState] = useState<State>('loading');
  const [more, setMore] = useState<'idle' | 'loading' | 'failed'>('idle');
  const [attempt, setAttempt] = useState(0);
  // A reload makes every earlier response obsolete.
  const run = useRef(0);

  useEffect(() => {
    let active = true;
    const read = () =>
      void completedWorkouts(userId)
        .then((workouts) => {
          if (!active) return;
          // A workout that just uploaded left the phone but not this list.
          setPhone((previous) => [
            ...workouts,
            ...previous
              .filter((old) => !workouts.some(({ id }) => id === old.id))
              .map((old) => ({ ...old, syncStatus: 'SYNCED' as const })),
          ]);
        })
        .catch(() => undefined);
    read();
    window.addEventListener('gym-workout-updated', read);
    return () => {
      active = false;
      window.removeEventListener('gym-workout-updated', read);
    };
  }, [userId]);

  useEffect(() => {
    const current = ++run.current;
    setMore('idle');
    if (!online) {
      setState('offline');
      return;
    }
    setState('loading');
    loadHistory(userId)
      .then((page) => {
        if (current !== run.current) return;
        setServer(page);
        setState('ready');
      })
      .catch((error: unknown) => {
        if (current === run.current)
          setState(networkFailure(error) ? 'offline' : 'failed');
      });
    return () => {
      run.current++;
    };
  }, [userId, online, attempt]);

  async function loadMore() {
    if (!server?.next || more === 'loading') return;
    const current = run.current;
    setMore('loading');
    try {
      const page = await loadHistory(userId, server.next);
      if (current !== run.current) return;
      setServer({
        workouts: [...server.workouts, ...page.workouts],
        next: page.next,
      });
      setMore('idle');
    } catch {
      if (current === run.current) setMore('failed');
    }
  }

  const workouts = useMemo(() => mergeHistory(server, phone), [server, phone]);
  return {
    workouts,
    state,
    more,
    hasMore: state === 'ready' && Boolean(server?.next),
    loadMore,
    retry: () => {
      // Reconnecting loads again by itself.
      if (online) setAttempt((value) => value + 1);
      else void checkConnection();
    },
  };
}
