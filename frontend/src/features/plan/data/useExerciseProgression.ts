import { useEffect, useState } from 'react';
import {
  loadProgression,
  type ExerciseProgression,
} from './exerciseProgression';

export function useExerciseProgression(userId: string, itemId: string) {
  const [data, setData] = useState<ExerciseProgression>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setError('');
    loadProgression(userId, itemId)
      .then((value) => {
        if (active) setData(value);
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
  }, [userId, itemId, attempt]);
  return {
    data,
    setData,
    error,
    setError,
    reload: () => {
      setData(undefined);
      setAttempt((value) => value + 1);
    },
  };
}
