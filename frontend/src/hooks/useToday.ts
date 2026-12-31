import { useEffect, useState } from 'react';

/** The current time, refreshed at midnight and when the app is reopened. */
export function useToday() {
  const [now, setNow] = useState(() => new Date());
  const day = now.toDateString();
  useEffect(() => {
    const update = () => setNow(new Date());
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    const timer = window.setTimeout(
      update,
      midnight.getTime() - Date.now() + 50,
    );
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, [day]);
  return now;
}
