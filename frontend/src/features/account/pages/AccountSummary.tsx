import { useNavigate, useOutletContext, useLocation, Link } from 'react-router';
import { signOut, type Account } from '../data/session';
import { hasPendingMoves } from '../../plan/data/offlineWeek';
import { toast } from 'sonner';

export default function AccountSummary() {
  const account = useOutletContext<Account>();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return (
    <main className="flex-1 bg-workout px-5 py-8 text-workout-text">
      <section className="mx-auto flex max-w-sm flex-col gap-5">
        <p className="text-body">
          {account.offline
            ? 'You’re offline.'
            : pathname === '/profile'
              ? account.name
              : 'Welcome, ' + account.name + '.'}
        </p>
        {pathname === '/home' && (
          <Link to="/plan" className="text-workout-accent underline">
            View your week
          </Link>
        )}
        <button
          className="min-h-12 rounded-xl border text-body"
          onClick={async () => {
            if (await hasPendingMoves(account.userId).catch(() => false)) {
              toast.warning(
                'Pending moves stay on this device until you sign back into this account.',
              );
            }
            const request = signOut();
            navigate('/log-in', { replace: true });
            try {
              await request;
              toast.success('Signed out');
            } catch {
              toast.error(
                'Signed out on this device. Server sign-out could not be confirmed.',
              );
            }
          }}
        >
          Sign out
        </button>
      </section>
    </main>
  );
}
