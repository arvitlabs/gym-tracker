import { Check, CloudOff, CloudUpload, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import type { CompletedWorkout } from '../data/workoutDraft';
import { isUploading, retryWorkout } from '../data/workoutSync';

export default function SyncStatus({
  userId,
  workout,
}: {
  userId: string;
  workout: CompletedWorkout;
}) {
  const online = useOnlineStatus();
  const failed = workout.syncStatus === 'FAILED';
  const [Icon, text] =
    workout.syncStatus === 'SYNCED'
      ? [Check, 'Saved to your account.']
      : failed
        ? [
            TriangleAlert,
            `Saved on this phone, but not uploaded. ${workout.syncError ?? ''}`,
          ]
        : isUploading(workout.id)
          ? [CloudUpload, 'Saved on this phone. Uploading…']
          : [
              CloudOff,
              online
                ? 'Saved on this phone. Waiting to upload.'
                : 'Saved on this phone. It will upload when you’re back online.',
            ];
  return (
    <div className="grid gap-3 rounded-xl border border-workout-border bg-panel-workout p-4 text-body text-workout-muted">
      <p role="status" className="flex items-start gap-2">
        <Icon
          className="mt-1 size-5 shrink-0 text-workout-accent"
          aria-hidden
        />
        <span className="min-w-0 break-words">{text}</span>
      </p>
      {failed && (
        <Button
          variant="outline"
          className="min-h-12 border-workout-border bg-transparent text-body"
          disabled={!online}
          onClick={() =>
            void retryWorkout(userId, workout.id).catch(() => undefined)
          }
        >
          Try upload again
        </Button>
      )}
    </div>
  );
}
