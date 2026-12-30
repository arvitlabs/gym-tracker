import { useEffect } from 'react';
import { useLocation, useOutletContext } from 'react-router';
import { toast } from 'sonner';
import { readSchedule } from '../data/offlineWeek';

// The Plan screen manages its own visible loading, recovery, and sync state.
export default function WeekSync() {
  const { userId } = useOutletContext<{ userId: string }>();
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname === '/plan') return;
    let active = true;
    function sync() {
      if (!navigator.onLine || document.hidden) return;
      readSchedule(userId, 'sync')
        .then((result) => {
          if (!active || !result || result.offline) return;
          if (result.conflict)
            toast.error(
              'Schedule changed on another device. Review your week in Plan.',
            );
          else toast.success('Your offline moves are synced.');
        })
        .catch(() => {
          if (active)
            toast.error('Could not sync your week. Open Plan to retry.');
        });
    }
    sync();
    window.addEventListener('online', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      active = false;
      window.removeEventListener('online', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [userId, pathname]);
  return null;
}
