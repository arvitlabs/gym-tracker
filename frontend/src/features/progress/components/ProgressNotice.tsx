import { Button } from '@/components/ui/button';

/** Explains why the numbers may be missing workouts. */
export default function ProgressNotice({
  state,
  onRetry,
}: {
  state: 'loading' | 'ready' | 'offline' | 'failed';
  onRetry: () => void;
}) {
  if (state === 'offline')
    return (
      <p role="status" className="text-label font-normal text-workout-muted">
        Offline · Counting the workouts on this phone.
      </p>
    );
  if (state !== 'failed') return null;
  return (
    <div role="alert" className="flex flex-wrap items-center gap-2">
      <p className="min-w-0 flex-1 text-label font-normal text-workout-muted">
        Could not load your progress. Counting only the workouts on this phone.
      </p>
      <Button
        variant="outline"
        className="min-h-11 border-workout-border-strong bg-transparent text-body"
        onClick={onRetry}
      >
        Try again
      </Button>
    </div>
  );
}
