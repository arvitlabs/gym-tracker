import { apiBaseUrl } from '@/config';

/**
 * The app's one view of the connection.
 * - online: requests are made.
 * - lost: the server cannot be reached and the user has not chosen yet.
 * - offline: the user chose offline mode.
 */
export type Connection = 'online' | 'lost' | 'offline';

// Offline mode must survive closing the app without a signal.
const modeKey = 'gym-tracker-offline-mode';
const recheckMs = 10000;

let state: Connection = localStorage.getItem(modeKey)
  ? 'offline'
  : navigator.onLine
    ? 'online'
    : 'lost';
const listeners = new Set<() => void>();
const reconnected = new Set<() => void>();
let checking: Promise<boolean> | undefined;
let timer: number | undefined;

function set(next: Connection) {
  if (next === 'offline') localStorage.setItem(modeKey, '1');
  else localStorage.removeItem(modeKey);
  if (next === state) return;
  state = next;
  schedule();
  listeners.forEach((listener) => listener());
}

function schedule() {
  window.clearInterval(timer);
  timer =
    state === 'online'
      ? undefined
      : window.setInterval(() => {
          if (!document.hidden) void checkConnection();
        }, recheckMs);
}

export const connection = () => state;
export const isOnline = () => state === 'online';

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Runs each time the server is confirmed after a signal change. */
export function onReconnect(listener: () => void) {
  reconnected.add(listener);
  return () => {
    reconnected.delete(listener);
  };
}

/** Ask the server itself. The phone can report a signal that leads nowhere. */
export function checkConnection() {
  checking ??= (async () => {
    const reached =
      navigator.onLine &&
      (await fetch(apiBaseUrl + '/health', {
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      }).then(
        async (response) =>
          response.ok && (await response.json())?.success === true,
        () => false,
      ));
    const returned = reached && state !== 'online';
    if (reached) set('online');
    else if (state === 'online') set('lost');
    if (returned) reconnected.forEach((listener) => listener());
    return reached;
  })()
    .catch(() => false)
    .finally(() => {
      checking = undefined;
    });
  return checking;
}

export function goOffline() {
  set('offline');
}

/** A request that never got an answer may mean the connection is gone. */
export function reportNoAnswer() {
  if (state === 'online') void checkConnection();
}

window.addEventListener('offline', () => {
  if (state === 'online') set('lost');
});
window.addEventListener('online', () => {
  const wasOnline = isOnline();
  void checkConnection().then((reached) => {
    if (reached && wasOnline) reconnected.forEach((listener) => listener());
  });
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && state !== 'online') void checkConnection();
});
schedule();
if (state !== 'online') void checkConnection();
