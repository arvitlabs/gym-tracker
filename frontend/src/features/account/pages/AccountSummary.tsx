import { useOutletContext } from 'react-router';
import SignOutButton from '../components/SignOutButton';
import type { Account } from '../data/session';

// Shown when setup stopped before the first plan was saved.
export default function AccountSummary() {
  const account = useOutletContext<Account>();
  return (
    <main className="flex-1 bg-workout px-5 py-8 text-workout-text">
      <section className="mx-auto flex max-w-sm flex-col gap-5">
        <p className="text-body">
          {account.offline ? 'You’re offline.' : `Welcome, ${account.name}.`}
        </p>
        <SignOutButton userId={account.userId} />
      </section>
    </main>
  );
}
