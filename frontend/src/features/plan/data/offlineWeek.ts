import { isOnline } from '@/lib/connection';
import Dexie, { type EntityTable } from 'dexie';
import { AccountApiError } from '../../account/data/session';
import { saveClips } from './exerciseMedia';
import { loadWeek, swapDays, type SwapRequest, type Week } from './week';

type LocalWeek = { userId: string; week: Week; outbox: SwapRequest[] };
const db = new Dexie('gym-tracker') as Dexie & {
  weeks: EntityTable<LocalWeek, 'userId'>;
};
db.version(1).stores({ weeks: 'userId' });

export function networkFailure(err: unknown) {
  return (
    err instanceof TypeError ||
    (err instanceof DOMException && err.name === 'TimeoutError')
  );
}

export async function queueSwap(userId: string, request: SwapRequest) {
  return db.transaction('rw', db.weeks, async () => {
    const saved = await db.weeks.get(userId);
    if (
      !saved ||
      saved.week.planId !== request.planId ||
      saved.week.version !== request.version
    )
      throw new Error('Download your current week before moving days offline.');
    const { week, outbox } = saved;
    if (
      !request.targetDayId ||
      !week.days.some(
        (d) => d.id === request.dayId && d.weekday === request.from,
      ) ||
      !week.days.some(
        (d) => d.id === request.targetDayId && d.weekday === request.to,
      )
    )
      throw new Error('Offline swaps need two downloaded training days.');
    for (const day of week.days) {
      if (day.id === request.dayId) day.weekday = request.to;
      else if (day.id === request.targetDayId) day.weekday = request.from;
    }
    week.version++;
    outbox.push(request);
    // The visible schedule and its replay instructions must survive a reload together.
    await db.weeks.put(saved);
    return saved;
  });
}

/**
 * Move a workout to another weekday, now or on reconnect. An unanswered swap is
 * queued with the same request ID, so the server applies it once.
 */
export async function moveDay(userId: string, request: SwapRequest) {
  if (isOnline())
    try {
      return await swapDays(request, userId);
    } catch (error) {
      if (!request.targetDayId || !networkFailure(error)) throw error;
    }
  await queueSwap(userId, request);
}

async function acknowledge(userId: string, requestId: string) {
  return db.transaction('rw', db.weeks, async () => {
    const saved = await db.weeks.get(userId);
    if (saved?.outbox[0]?.requestId !== requestId) return;
    saved.outbox.shift();
    await db.weeks.put(saved);
  });
}

async function fetchSchedule(
  userId: string,
  mode: 'open' | 'refresh' | 'sync' | 'reconcile' = 'open',
) {
  const saved = await db.weeks.get(userId);
  if (mode === 'sync' && !saved?.outbox.length) return;
  const queued = saved?.outbox ?? [];
  const local = (copy: LocalWeek) => ({
    week: copy.week,
    queued: copy.outbox.length,
    offline: true,
    conflict: false,
  });
  if (!isOnline() && saved && mode !== 'reconcile') return local(saved);
  let conflict = false;
  try {
    for (const request of queued) {
      try {
        await swapDays(request, userId);
      } catch (err) {
        if (
          !(err instanceof AccountApiError) ||
          (err.status !== 409 && err.status !== 404)
        )
          throw err;
        // Remaining moves depend on the rejected version. Replace them only after a fresh read.
        conflict = true;
        break;
      }
      await acknowledge(userId, request.requestId);
    }
    const week = await loadWeek(userId);
    await db.transaction('rw', db.weeks, async () => {
      const latest = await db.weeks.get(userId);
      if (
        latest?.outbox.length &&
        (!conflict || latest.week.version !== saved?.week.version)
      )
        return;
      await db.weeks.put({ userId, week, outbox: [] });
    });
    saveClips(week);
    return { week, queued: 0, offline: false, conflict };
  } catch (err) {
    if (err instanceof AccountApiError && err.status === 404)
      await db.weeks.delete(userId);
    if (saved && mode !== 'reconcile' && !conflict && networkFailure(err)) {
      const latest = await db.weeks.get(userId);
      if (latest) return local(latest);
    }
    throw err;
  }
}

export function savedWeek(userId: string) {
  return db.weeks.get(userId).then((row) => row?.week);
}

export function hasPendingMoves(userId: string) {
  return db.weeks.get(userId).then((row) => Boolean(row?.outbox.length));
}

// Navigating from Today to Plan can start both reads before the first upload finishes.
const syncing = new Map<string, ReturnType<typeof fetchSchedule>>();

export function readSchedule(
  userId: string,
  mode: 'open' | 'refresh' | 'sync' | 'reconcile' = 'open',
): ReturnType<typeof fetchSchedule> {
  const pending = syncing.get(userId);
  if (pending) {
    if (mode === 'reconcile')
      return pending
        .catch(() => undefined)
        .then(() => readSchedule(userId, mode));
    if (mode === 'sync') return pending;
    return pending.then((result) => result ?? readSchedule(userId, mode));
  }
  const request = fetchSchedule(userId, mode).finally(() =>
    syncing.delete(userId),
  );
  syncing.set(userId, request);
  return request;
}
