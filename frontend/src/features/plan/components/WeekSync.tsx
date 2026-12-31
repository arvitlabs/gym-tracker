import { isOnline, onReconnect } from '@/lib/connection';
import { useEffect } from 'react';
import { useLocation, useOutletContext } from 'react-router';
import { toast } from 'sonner';
import { hasPendingMoves, readSchedule, savedWeek } from '../data/offlineWeek';

// The Plan screen manages its own visible loading, recovery, and sync state.
export default function WeekSync() {
  const { userId } = useOutletContext<{ userId: string }>();
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname === '/plan') return;
    let active = true;
    async function sync() {
      if (!isOnline() || document.hidden) return;
      try {
        if (!(await hasPendingMoves(userId))) {
          // Offline mode needs the plan even if Today and Plan never opened.
          if (active && pathname !== '/home' && !(await savedWeek(userId)))
            await readSchedule(userId, 'open');
          return;
        }
        if (!active) return;
        const result = await readSchedule(userId, 'sync');
        if (!active || !result || result.offline) return;
        if (result.conflict)
          toast.error(
            'Schedule changed on another device. Review your week in Plan.',
          );
        else toast.success('Your offline moves are synced.');
      } catch {
        if (active)
          toast.error('Could not sync your week. Open Plan to retry.');
      }
    }
    sync();
    const stopListening = onReconnect(sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      active = false;
      stopListening();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [userId, pathname]);
  return null;
}
