import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router';
import { Button } from '@/components/ui/button';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import SignOutButton from '../../account/components/SignOutButton';
import type { Account } from '../../account/data/session';
import ProfileDetails from '../components/ProfileDetails';
import { loadProfile, type Profile } from '../data/profile';

export default function ProfilePage() {
  const account = useOutletContext<Account>();
  const { userId } = account;
  const online = useOnlineStatus();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const loaded = profile !== null;

  useEffect(() => {
    // Reconnecting must not replace what the user is typing.
    if (!online || loaded) return;
    let active = true;
    setFailed(false);
    loadProfile(userId)
      .then((value) => {
        if (active) setProfile(value);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [userId, online, loaded, attempt]);

  return (
    <main className="mx-auto max-w-lg space-y-5 px-5 pt-5 pb-10 text-body">
      {!account.offline && (
        <p className="font-display text-week-title font-bold uppercase">
          {account.name}
        </p>
      )}
      {!online && (
        <p
          role="status"
          className="rounded-xl border border-workout-border bg-panel-workout p-4"
        >
          {loaded
            ? 'You’re offline. Connect to save changes.'
            : 'You’re offline. Connect to see and edit your profile.'}
        </p>
      )}
      {profile ? (
        <ProfileDetails
          userId={userId}
          profile={profile}
          online={online}
          onSaved={setProfile}
        />
      ) : failed ? (
        <div
          role="alert"
          className="grid gap-3 rounded-xl border border-workout-border bg-panel-workout p-4"
        >
          <p>Could not load your profile.</p>
          <Button
            className="min-h-11 text-body"
            onClick={() => setAttempt(attempt + 1)}
          >
            Try again
          </Button>
        </div>
      ) : (
        online && <p role="status">Loading your profile…</p>
      )}
      <SignOutButton userId={userId} />
    </main>
  );
}
