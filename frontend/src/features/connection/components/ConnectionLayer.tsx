import { useEffect, useRef, type CSSProperties } from 'react';
import { CloudOff } from 'lucide-react';
import { Outlet, useLocation, useOutletContext } from 'react-router';
import { toast } from 'sonner';
import { useConnection } from '@/hooks/useConnection';
import type { Account } from '../../account/data/session';
import NoSignalPrompt from './NoSignalPrompt';

/** Shows the connection on every signed-in screen. */
export default function ConnectionLayer() {
  const account = useOutletContext<Account>();
  const connection = useConnection();
  const { pathname, search } = useLocation();
  // The workout, its guide and its summary must never be covered.
  const inWorkout =
    pathname === '/workout' ||
    pathname.startsWith('/workout/complete/') ||
    new URLSearchParams(search).get('from') === 'workout';
  const banner =
    connection === 'offline'
      ? 'Offline mode'
      : connection === 'lost' && inWorkout
        ? 'No signal · Still saving'
        : null;

  const previous = useRef(connection);
  const quiet = useRef(inWorkout);
  quiet.current = inWorkout;
  useEffect(() => {
    if (
      connection === 'online' &&
      previous.current !== 'online' &&
      !quiet.current
    )
      toast.success('You’re back online.');
    previous.current = connection;
  }, [connection]);

  return (
    <div
      className="flex h-dvh flex-col bg-workout font-body text-workout-text"
      // The banner covers the notch, so headers below it add no second gap.
      style={banner ? ({ '--safe-top': '0px' } as CSSProperties) : undefined}
    >
      <div role="status" className="shrink-0 empty:hidden">
        {banner && (
          <p className="flex min-h-8 items-center justify-center gap-2 bg-workout-border px-4 pt-[max(0.25rem,env(safe-area-inset-top))] pb-1 text-label font-semibold text-workout-warning">
            <CloudOff aria-hidden className="size-4 shrink-0" />
            {banner}
          </p>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <Outlet context={account} />
      </div>
      <NoSignalPrompt
        open={connection === 'lost' && !inWorkout}
        userId={account.userId}
      />
    </div>
  );
}
