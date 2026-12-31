import { Button } from '@/components/ui/button';
import { onReconnect } from '@/lib/connection';
import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { current, onSessionEnd, type Account } from '../data/session';

const destinations = {
  setup: '/onboarding',
  'first-plan': '/onboarding/plan',
  active: '/home',
} as const;

export default function RequireSession({
  mode,
}: {
  mode: 'entry' | keyof typeof destinations;
}) {
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const { pathname, search, hash } = useLocation();
  useEffect(() => {
    let active = true;
    const unsubscribe = onSessionEnd(() => {
      active = false;
      setAccount(null);
      setError('');
    });
    current()
      .then((result) => {
        if (active) setAccount(result);
      })
      .catch(() => {
        if (active) setError('Could not connect. Please try again.');
      });
    // An offline start used the saved account. Confirm it once connected.
    const stopListening = onReconnect(() => {
      current()
        .then((result) => {
          if (active) setAccount(result);
        })
        .catch(() => undefined);
    });
    return () => {
      active = false;
      unsubscribe();
      stopListening();
    };
  }, [retry]);
  if (error)
    return (
      <main className="mx-auto grid w-full max-w-sm gap-4 p-5 text-body">
        <p role="alert">{error}</p>
        <Button
          className="min-h-12 text-body"
          onClick={() => {
            setError('');
            setRetry(retry + 1);
          }}
        >
          Retry
        </Button>
      </main>
    );
  if (account === undefined)
    return (
      <main className="p-5 text-body" role="status">
        Loading…
      </main>
    );

  if (
    account?.offline &&
    pathname !== '/plan' &&
    pathname !== '/profile' &&
    pathname !== '/home' &&
    !/^\/progress(?:\/workouts\/[^/]+)?$/.test(pathname) &&
    pathname !== '/workout' &&
    !pathname.startsWith('/workout/complete/') &&
    !/^\/plan\/exercises\/[^/]+(?:\/progression)?$/.test(pathname)
  )
    return <Navigate to="/plan" replace />;
  if (mode === 'entry')
    return account ? <Navigate to={account.destination} replace /> : <Outlet />;
  if (!account)
    return (
      <Navigate
        to="/log-in"
        replace
        state={{ from: pathname + search + hash }}
      />
    );
  if (account.destination !== destinations[mode])
    return <Navigate to={account.destination} replace />;
  return <Outlet context={account} />;
}
