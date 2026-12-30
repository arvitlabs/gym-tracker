import { useEffect } from 'react';
import { Outlet, useOutletContext } from 'react-router';
import { toast } from 'sonner';
import type { Account } from '../../account/data/session';
import { syncWorkouts } from '../data/workoutSync';

// Uploads finished workouts from any signed-in screen.
export default function WorkoutSync() {
  const account = useOutletContext<Account>();
  const { userId } = account;
  useEffect(() => {
    let active = true;
    const sync = () => {
      if (document.hidden) return;
      syncWorkouts(userId)
        .then(({ synced, failed }) => {
          if (!active) return;
          // The summary already shows its own upload state.
          const onSummary =
            window.location.pathname.startsWith('/workout/complete/');
          if (synced && !onSummary)
            toast.success(
              synced === 1
                ? 'Workout saved to your account.'
                : `${synced} workouts saved to your account.`,
            );
          if (failed && !onSummary)
            toast.error('A workout could not be uploaded. See Today.');
        })
        .catch(() => {
          // The queue stays on the phone and the next trigger tries again.
        });
    };
    sync();
    const timer = window.setInterval(sync, 60000);
    window.addEventListener('online', sync);
    window.addEventListener('gym-workout-finished', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener('online', sync);
      window.removeEventListener('gym-workout-finished', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [userId]);
  return <Outlet context={account} />;
}
