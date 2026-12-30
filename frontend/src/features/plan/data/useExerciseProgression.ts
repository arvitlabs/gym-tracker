import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useEffect, useRef, useState } from 'react';
import {
  loadProgression,
  type ExerciseProgression,
} from './exerciseProgression';

export function useExerciseProgression(userId: string, itemId: string) {
  const online = useOnlineStatus();
  const loadedFor = useRef<string | null>(null);
  const [data, setData] = useState<ExerciseProgression>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const key = userId + ':' + itemId;
    if (loadedFor.current === key) return;
    setData(undefined);
    if (!online) return;
    let active = true;
    setError('');
    loadProgression(userId, itemId)
      .then((value) => {
        if (active) {
          loadedFor.current = key;
          setData(value);
        }
      })
      .catch((err: unknown) => {
        if (active)
          setError(
            err instanceof Error
              ? err.message
              : 'Could not load exercise progression.',
          );
      });
    return () => {
      active = false;
    };
  }, [userId, itemId, attempt, online]);
  return {
    data,
    setData,
    error,
    setError,
    reload: () => {
      loadedFor.current = null;
      setData(undefined);
      setAttempt((value) => value + 1);
    },
  };
}
