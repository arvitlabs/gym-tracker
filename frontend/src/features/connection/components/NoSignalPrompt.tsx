import { useState } from 'react';
import { WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { checkConnection, goOffline } from '@/lib/connection';
import { savedWeek } from '../../plan/data/offlineWeek';

/** Asks what to do when the connection is lost outside a workout. */
export default function NoSignalPrompt({
  open,
  userId,
}: {
  open: boolean;
  userId: string;
}) {
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState('');

  async function tryAgain() {
    setMessage('');
    setChecking(true);
    const reached = await checkConnection();
    setChecking(false);
    if (!reached) setMessage('Still no signal.');
  }

  async function choose() {
    const week = await savedWeek(userId).catch(() => undefined);
    if (week) {
      setMessage('');
      goOffline();
    } else
      setMessage(
        'Your plan isn’t on this phone yet. Connect to the internet once to download it.',
      );
  }

  return (
    <Dialog open={open}>
      <DialogContent
        role="alertdialog"
        showCloseButton={false}
        // Closing it any other way would leave the choice open.
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
        className="gap-4 rounded-3xl border border-workout-border-strong bg-panel-workout p-5 font-body text-workout-text"
      >
        <WifiOff aria-hidden className="size-9 text-workout-accent" />
        <div className="grid gap-2">
          <DialogTitle className="font-display text-title font-bold uppercase">
            No signal
          </DialogTitle>
          <DialogDescription className="text-body text-workout-soft">
            Gym Tracker can’t reach the server. You can go offline and keep
            training with your saved plan. Finished workouts upload when the
            signal is back.
          </DialogDescription>
        </div>
        <p
          role="status"
          className="text-body text-workout-warning empty:hidden"
        >
          {message}
        </p>
        <div className="grid gap-2">
          <Button
            className="min-h-14 rounded-[14px] text-body font-bold"
            disabled={checking}
            onClick={() => void tryAgain()}
          >
            {checking ? 'Checking…' : 'Try again'}
          </Button>
          <Button
            variant="outline"
            className="min-h-14 rounded-[14px] border-workout-border-strong bg-transparent text-body font-semibold hover:bg-workout-border hover:text-workout-text"
            onClick={() => void choose()}
          >
            Go offline
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
