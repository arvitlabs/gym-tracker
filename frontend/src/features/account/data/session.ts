import { checkConnection, isOnline, reportNoAnswer } from '@/lib/connection';
import { apiBaseUrl } from '@/config';
export type Account = {
  userId: string;
  offline?: boolean;
  name: string;
  destination: '/onboarding' | '/onboarding/plan' | '/home';
};
async function readAccount(response: Response) {
  const envelope = await response.json();
  const data = envelope?.data;
  if (
    envelope?.success !== true ||
    !data ||
    typeof data.userId !== 'string' ||
    !data.userId ||
    typeof data.name !== 'string' ||
    !['/onboarding', '/onboarding/plan', '/home'].includes(data.destination)
  )
    throw new Error('Unexpected account response.');
  const account: Account = {
    userId: data.userId,
    name: data.name,
    destination: data.destination,
  };
  return { account, token: data.accessToken as unknown };
}
let access = '';
let owner = '';
const deviceKey = 'gym-tracker-offline-owner';

function remember(account: Account) {
  owner = account.userId;
  // Only enable local access for a previously authenticated, onboarded account.
  if (account.destination === '/home') {
    localStorage.setItem(
      deviceKey,
      JSON.stringify({
        userId: owner,
        name: account.name,
        expires: Date.now() + 30 * 86400000,
      }),
    );
  } else localStorage.removeItem(deviceKey);
}

function offlineAccount(): Account | null {
  const stored = localStorage.getItem(deviceKey);
  if (!stored || localStorage.getItem(signedOutKey)) return null;
  const { userId, name, expires } = JSON.parse(stored);
  if (
    typeof userId !== 'string' ||
    !userId ||
    !Number.isFinite(expires) ||
    expires <= Date.now()
  )
    return null;
  owner = userId;
  return {
    // Phones signed in before names were kept have none until they reconnect.
    name: typeof name === 'string' && name ? name : 'there',
    userId,
    destination: '/home',
    offline: true,
  };
}

let pending: Promise<Account | null> | undefined;
let signOutPending: Promise<void> | undefined;
const signedOutKey = 'gym-tracker-signed-out';

// A response from a previous login must never be replayed under a new account.
let sessionVersion = 0;
const listeners = new Set<() => void>();
function endSession() {
  access = '';
  owner = '';
  sessionVersion++;
  listeners.forEach((listener) => listener());
}

export function onSessionEnd(listener: () => void) {
  function storageChanged(event: StorageEvent) {
    if (event.key === signedOutKey && event.newValue) endSession();
    if (
      event.key === deviceKey &&
      event.newValue &&
      owner &&
      JSON.parse(event.newValue).userId !== owner
    )
      endSession();
  }
  listeners.add(listener);
  window.addEventListener('storage', storageChanged);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', storageChanged);
  };
}

const authOptions: RequestInit = {
  method: 'POST',
  credentials: 'include',
  headers: { 'Content-Type': 'application/json', 'X-Gym-Request': '1' },
};
function hasEnded(version: number) {
  return (
    version !== sessionVersion || Boolean(localStorage.getItem(signedOutKey))
  );
}

async function accept(response: Response, version: number): Promise<Account> {
  const { account, token } = await readAccount(response);
  if (version !== sessionVersion)
    throw new AccountApiError(
      'The session has changed. Please sign in again.',
      401,
    );
  if (typeof token !== 'string' || !token)
    throw new Error('Missing session credentials.');
  if (owner && owner !== account.userId) {
    endSession();
    throw new AccountApiError('Account changed. Sign in again.', 401);
  }
  access = token;
  remember(account);
  return account;
}

async function restore(): Promise<Account | null> {
  const version = sessionVersion;
  if (access) {
    const response = await fetch(apiBaseUrl + '/accounts/me', {
      headers: { Authorization: 'Bearer ' + access },
      signal: AbortSignal.timeout(5000),
    });
    if (hasEnded(version)) return null;
    if (response.ok) {
      const { account } = await readAccount(response);
      if (hasEnded(version)) return null;
      remember(account);
      return account;
    }
    if (response.status !== 401) throw new Error('Session unavailable');
  }
  const response = await fetch(apiBaseUrl + '/accounts/refresh', {
    ...authOptions,
    signal: AbortSignal.timeout(5000),
  });
  if (hasEnded(version)) return null;
  if (response.status === 401) {
    localStorage.removeItem(deviceKey);
    endSession();
    return null;
  }
  if (!response.ok) throw new Error('Session unavailable');
  return accept(response, version);
}
export function current() {
  if (localStorage.getItem(signedOutKey)) return Promise.resolve(null);
  if (!isOnline()) {
    const saved = offlineAccount();
    if (saved) return Promise.resolve(saved);
  }
  if (pending) return pending;
  const version = sessionVersion;
  const request = restore()
    .catch((err: unknown) => {
      if (hasEnded(version)) return null;
      if (
        err instanceof TypeError ||
        (err instanceof DOMException && err.name === 'TimeoutError')
      ) {
        reportNoAnswer();
        const cached = offlineAccount();
        if (cached) return cached;
      }
      throw err;
    })
    .finally(() => {
      if (pending === request) pending = undefined;
    });
  pending = request;
  return request;
}
export function signOut() {
  localStorage.setItem(signedOutKey, '1');
  localStorage.removeItem(deviceKey);
  endSession();
  signOutPending = (async () => {
    await pending?.catch(() => {});
    const response = await fetch(apiBaseUrl + '/accounts/logout', {
      ...authOptions,
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok)
      throw new Error('Server sign-out could not be confirmed.');
  })().finally(() => {
    signOutPending = undefined;
  });
  return signOutPending;
}

async function beginSession(response: Response, version: number) {
  const account = await accept(response, version);
  // A new guard must not join a restore started by the previous identity.
  sessionVersion++;
  pending = undefined;
  localStorage.removeItem(signedOutKey);
  // The server just answered, so leave offline mode without waiting.
  if (!isOnline()) await checkConnection();
  return account;
}

export async function login(phone: string, password: string) {
  await signOutPending?.catch(() => {});
  const version = sessionVersion;
  const response = await fetch(`${apiBaseUrl}/accounts/login`, {
    ...authOptions,
    body: JSON.stringify({ phone, password }),
  });
  if (!response.ok) await throwApiError(response);
  return beginSession(response, version);
}

export async function signup(input: {
  name: string;
  phone: string;
  password: string;
  code: string;
}) {
  await signOutPending?.catch(() => {});
  const version = sessionVersion;
  const response = await fetch(`${apiBaseUrl}/accounts/signup`, {
    ...authOptions,
    body: JSON.stringify(input),
  });
  if (!response.ok)
    throw new Error(
      response.status === 409
        ? 'An account with this phone already exists.'
        : 'Could not create your account. Check the backend and try again.',
    );
  return beginSession(response, version);
}

export class AccountApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function throwApiError(response: Response): Promise<never> {
  const body: unknown = await response.json().catch(() => null);
  const message =
    body &&
    typeof body === 'object' &&
    'error' in body &&
    body.error &&
    typeof body.error === 'object' &&
    'message' in body.error &&
    typeof body.error.message === 'string'
      ? body.error.message
      : 'Unable to complete your request. Please try again.';
  throw new AccountApiError(message, response.status);
}

export async function recoveryRequest(
  path: 'request' | 'verify' | 'reset',
  input: object,
) {
  const response = await fetch(`${apiBaseUrl}/accounts/recovery/${path}`, {
    ...authOptions,
    body: JSON.stringify(input),
  });
  if (!response.ok) await throwApiError(response);
}

export async function sessionRequest(
  path: string,
  input?: object,
  expectedOwner?: string,
) {
  const version = sessionVersion;
  const unauthorized = new AccountApiError('Please sign in again.', 401);
  const checkSession = () => {
    if (
      hasEnded(version) ||
      (expectedOwner && owner && owner !== expectedOwner)
    )
      throw unauthorized;
  };
  checkSession();
  // Offline mode answers from the phone without waiting for a request to fail.
  if (!isOnline()) throw new TypeError('Connection unavailable.');
  if (!access && !(await current())) throw unauthorized;
  checkSession();
  if (!access) throw new TypeError('Connection unavailable.');
  const send = (token: string) =>
    fetch(apiBaseUrl + path, {
      ...authOptions,
      method: input ? 'POST' : 'GET',
      headers: { ...authOptions.headers, Authorization: 'Bearer ' + token },
      body: input ? JSON.stringify(input) : undefined,
      signal: AbortSignal.timeout(10000),
    }).catch((error: unknown) => {
      reportNoAnswer();
      throw error;
    });
  const token = access;
  let response = await send(token);
  checkSession();
  if (response.status === 401) {
    // Another request may have already refreshed the expired token.
    if (access === token) access = '';
    if (!access && !(await current())) throw unauthorized;
    checkSession();
    if (!access) throw new TypeError('Connection unavailable.');
    response = await send(access);
    checkSession();
    if (response.status === 401) {
      localStorage.removeItem(deviceKey);
      endSession();
      throw unauthorized;
    }
  }
  if (!response.ok) {
    try {
      await throwApiError(response);
    } finally {
      checkSession();
    }
  }
  const envelope = await response.json();
  checkSession();
  return envelope.data;
}
