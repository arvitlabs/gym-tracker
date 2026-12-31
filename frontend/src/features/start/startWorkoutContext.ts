import { createContext, useContext } from 'react';

export type StartRequest = {
  /** A plan day that is already chosen. */
  dayId?: string;
  /** Show the list of workouts at once. */
  change?: boolean;
};
type StartWorkout = {
  isOpen: boolean;
  open: (request?: StartRequest) => void;
};
export const StartWorkoutContext = createContext<StartWorkout | null>(null);

export function useStartWorkout() {
  const value = useContext(StartWorkoutContext);
  if (!value) throw new Error('StartWorkoutLayer is missing.');
  return value;
}
