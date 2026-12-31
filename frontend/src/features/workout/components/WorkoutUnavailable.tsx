import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import type { useFinishedWorkout } from '../data/useFinishedWorkout';

const messages = {
  offline:
    'This workout isn’t on this phone. Connect to the internet to open it.',
  missing: 'We couldn’t find this workout.',
  failed: 'Could not load this workout.',
};

/** Shown instead of a finished workout that is loading or cannot be opened. */
export default function WorkoutUnavailable({
  state,
  onRetry,
  back,
}: {
  state: ReturnType<typeof useFinishedWorkout>['state'];
  onRetry: () => void;
  back: { to: string; label: string };
}) {
  if (state === 'loading' || state === 'ready')
    return (
      <main className="p-5 text-body" role="status">
        Opening your workout…
      </main>
    );
  return (
    <main className="mx-auto grid max-w-lg gap-4 p-5 text-body">
      <p role="alert">{messages[state]}</p>
      {state !== 'missing' && (
        <Button className="min-h-12 text-body" onClick={onRetry}>
          Try again
        </Button>
      )}
      <Link to={back.to} className="underline">
        {back.label}
      </Link>
    </main>
  );
}
