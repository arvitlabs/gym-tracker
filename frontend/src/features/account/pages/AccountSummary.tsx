import { useState } from 'react';
import { useNavigate, useOutletContext, useLocation, Link } from 'react-router';
import { signOut, type Account } from '../data/session';
import { hasPendingMoves } from '../../plan/data/offlineWeek';
import { unsavedWorkouts } from '../../workout/data/workoutSync';
import { Button } from '@/components/ui/button';
import { ChoiceDialog } from '@/components/ui/choice-dialog';
import { toast } from 'sonner';

function warning({ active, unsynced }: { active: boolean; unsynced: number }) {
  const parts = [
    ...(active ? ['an unfinished workout'] : []),
    ...(unsynced
      ? [
          unsynced === 1
            ? '1 workout that hasn’t uploaded'
            : `${unsynced} workouts that haven’t uploaded`,
        ]
      : []),
  ];
  return parts.length
    ? `You have ${parts.join(' and ')}. ${active && !unsynced ? 'It stays' : 'Your workouts stay'} on this phone, hidden until you sign back in to this account.`
    : null;
}

export default function AccountSummary() {
  const account = useOutletContext<Account>();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState<string | null>(null);

  async function leave() {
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
  }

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
        <Button
          variant="outline"
          className="min-h-12 rounded-xl border-workout-border-strong bg-transparent text-body hover:bg-panel-workout hover:text-workout-text"
          onClick={async () => {
            const message = await unsavedWorkouts(account.userId).then(
              warning,
              () =>
                'We couldn’t check this phone for workouts that haven’t uploaded. Any that exist stay here until you sign back in to this account.',
            );
            if (message) setConfirm(message);
            else await leave();
          }}
        >
          Sign out
        </Button>
      </section>
      <ChoiceDialog
        open={confirm !== null}
        title="Sign out with unsaved workouts?"
        description={confirm}
        choices={[
          { value: 'stay', label: 'Stay signed in' },
          { value: 'leave', label: 'Sign out' },
        ]}
        onClose={() => setConfirm(null)}
        onSelect={(value) => {
          if (value === 'leave') void leave();
        }}
      />
    </main>
  );
}
