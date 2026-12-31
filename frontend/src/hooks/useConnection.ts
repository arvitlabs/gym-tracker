import { useSyncExternalStore } from 'react';
import { connection, subscribe } from '@/lib/connection';

export function useConnection() {
  return useSyncExternalStore(subscribe, connection);
}

/** False while the connection is lost and in offline mode. */
export function useOnlineStatus() {
  return useConnection() === 'online';
}
