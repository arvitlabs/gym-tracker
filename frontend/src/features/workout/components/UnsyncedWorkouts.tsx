import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import RemovalNotice from './RemovalNotice';
import { completedWorkouts } from '../data/activeWorkout';
import type { CompletedWorkout } from '../data/workoutDraft';
import { isUploading } from '../data/workoutSync';

export default function UnsyncedWorkouts({ userId }: { userId: string }) {
  const [workouts, setWorkouts] = useState<CompletedWorkout[]>([]);
  useEffect(() => {
    let mounted = true;
    const read = () =>
      void completedWorkouts(userId)
        .then((all) => {
          if (mounted)
            setWorkouts(all.filter((w) => w.syncStatus !== 'SYNCED'));
        })
        .catch(() => undefined);
    read();
    window.addEventListener('gym-workout-updated', read);
    return () => {
      mounted = false;
      window.removeEventListener('gym-workout-updated', read);
    };
  }, [userId]);
  if (!workouts.length) return null;
  return (
    <section
      aria-label="Workouts not uploaded yet"
      className="overflow-hidden rounded-xl border border-workout-border bg-panel-workout"
    >
      {workouts.map((workout) => (
        <Link
          key={workout.id}
          to={'/workout/complete/' + workout.id}
          className="flex min-h-14 items-center gap-3 border-workout-border px-4 py-3 text-body not-first:border-t focus-visible:outline-2 focus-visible:outline-workout-accent"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{workout.focus}</span>
            <span className="block text-label text-workout-muted">
              {workout.syncStatus === 'FAILED'
                ? 'Upload failed · Open to try again'
                : isUploading(workout.id)
                  ? 'Uploading…'
                  : 'Saved on this phone · Waiting to upload'}
            </span>
            <RemovalNotice workout={workout} />
          </span>
          <ChevronRight className="size-5 shrink-0" aria-hidden />
        </Link>
      ))}
    </section>
  );
}
