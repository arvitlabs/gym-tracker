import { Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStartWorkout } from '../startWorkoutContext';

/** The round button in the bottom navigation. */
export default function StartButton() {
  const { open } = useStartWorkout();
  return (
    <Button
      variant="ghost"
      aria-haspopup="dialog"
      onClick={() => open()}
      className="flex h-auto min-h-11 flex-col items-center gap-1 rounded-xl px-0 pt-0 text-caption font-semibold text-workout-text hover:bg-transparent hover:text-workout-text focus-visible:outline-2 focus-visible:outline-workout-accent"
    >
      <span className="-mt-[26px] grid size-[58px] place-items-center rounded-full bg-workout-accent text-workout-on-accent ring-[6px] ring-workout">
        <Play aria-hidden="true" className="size-6" fill="currentColor" />
      </span>
      Start
    </Button>
  );
}
