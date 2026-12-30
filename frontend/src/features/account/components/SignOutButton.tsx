import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ChoiceDialog } from '@/components/ui/choice-dialog';
import { hasPendingMoves } from '../../plan/data/offlineWeek';
import { unsavedWorkouts } from '../../workout/data/workoutSync';
import { signOut } from '../data/session';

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

export default function SignOutButton({ userId }: { userId: string }) {
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState<string | null>(null);

  async function leave() {
    if (await hasPendingMoves(userId).catch(() => false)) {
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
    <>
      <Button
        variant="outline"
        className="min-h-12 w-full rounded-xl border-workout-border-strong bg-transparent text-body hover:bg-panel-workout hover:text-workout-text"
        onClick={async () => {
          const message = await unsavedWorkouts(userId).then(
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
    </>
  );
}
