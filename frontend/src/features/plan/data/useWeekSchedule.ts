import {
  checkConnection,
  isOnline,
  onReconnect,
  subscribe,
} from '@/lib/connection';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { AccountApiError } from '../../account/data/session';
import { readSchedule, queueSwap, networkFailure } from './offlineWeek';
import {
  swapDays,
  reorderItems,
  resetPlan,
  weekdays,
  type Week,
  type SwapRequest,
} from './week';

type State =
  | 'loading'
  | 'ready'
  | 'saving'
  | 'refreshing'
  | 'retry-read'
  | 'retry-write'
  | 'signed-out'
  | 'empty';

export function useWeekSchedule(userId: string) {
  const [offline, setOffline] = useState(!isOnline());
  const [queued, setQueued] = useState(0);
  const pending = useRef<ReturnType<typeof readSchedule> | null>(null);
  const [week, setWeek] = useState<Week>();
  const [open, setOpen] = useState<string | null>(null);
  const [state, setState] = useState<State>('loading');
  const [attempt, setAttempt] = useState(0);
  const retryRequest = useRef<SwapRequest | null>(null);
  const mounted = useRef(false);
  const mustReconcile = useRef(false);

  function failed(err: unknown, writing: boolean) {
    const status = err instanceof AccountApiError ? err.status : 0;
    if (status === 401) setState('signed-out');
    else if (!writing && status === 404) {
      setWeek(undefined);
      setState('empty');
    } else if (writing && status >= 400 && status < 500) {
      retryRequest.current = null;
      toast.error(
        status === 409
          ? 'Your schedule changed on another device. Review the updated week and try again.'
          : 'Could not apply the move. Refreshing your week.',
      );
      reload(true);
    } else setState(writing ? 'retry-write' : 'retry-read');
  }

  function reload(reconcile = false) {
    mustReconcile.current ||= reconcile;
    setState('refreshing');
    setAttempt((n) => n + 1);
  }

  useEffect(() => {
    mounted.current = true;
    let active = true;
    pending.current ??= readSchedule(
      userId,
      mustReconcile.current ? 'reconcile' : attempt ? 'refresh' : 'open',
    ).finally(() => {
      pending.current = null;
    });
    pending.current
      .then((result) => {
        if (!active || !result) return;
        if (!result.offline) mustReconcile.current = false;
        setOffline(result.offline);
        setQueued(result.queued);
        if (result.conflict)
          toast.error(
            'Your schedule changed on another device. Offline changes could not be applied. Review the updated week.',
          );
        const data = result.week;
        setWeek(data);
        setState(data.days.length ? 'ready' : 'empty');
        if (!attempt) {
          // Open today's workout, or the next one after a rest day.
          const today = (new Date().getDay() + 6) % 7;
          const next = weekdays
            .map((_, i) => weekdays[(today + i) % 7].toUpperCase())
            .map((name) => data.days.find((day) => day.weekday === name))
            .find(Boolean);
          setOpen(next?.id ?? null);
        }
      })
      .catch((err) => {
        if (active) failed(err, false);
      });
    return () => {
      active = false;
      mounted.current = false;
    };
  }, [attempt, userId]);

  useEffect(() => {
    function reconnect() {
      if (
        isOnline() &&
        !document.hidden &&
        !pending.current &&
        !retryRequest.current
      )
        reload();
    }
    function disconnect() {
      if (!isOnline()) setOffline(true);
    }
    const stopReconnect = onReconnect(reconnect);
    const stopDisconnect = subscribe(disconnect);
    document.addEventListener('visibilitychange', reconnect);
    return () => {
      stopReconnect();
      stopDisconnect();
      document.removeEventListener('visibilitychange', reconnect);
    };
  }, []);

  async function saveLocally(request: SwapRequest) {
    try {
      const saved = await queueSwap(userId, request);
      if (!mounted.current) return;
      setWeek(saved.week);
      setQueued(saved.outbox.length);
      setOffline(true);
    } catch {
      toast.error(
        'Could not save the move on this device. Reconnect and try again.',
      );
    }
    retryRequest.current = null;
    if (mounted.current) setState('ready');
  }

  async function submit(request: SwapRequest) {
    setState('saving');
    try {
      if (offline || !isOnline()) return await saveLocally(request);
      await swapDays(request, userId);
      if (!mounted.current) return;
      retryRequest.current = null;
      toast.success(
        'Workout moved to ' +
          request.to[0] +
          request.to.slice(1).toLowerCase() +
          '.',
      );
      reload(true);
    } catch (err) {
      if (!mounted.current) return;
      if (request.targetDayId && networkFailure(err))
        await saveLocally(request);
      else failed(err, true);
    }
  }

  function move(source: string, target: string) {
    if (!week || state !== 'ready' || retryRequest.current || source === target)
      return;
    const dayAt = (weekday: string) =>
      week.days.find((d) => d.weekday === weekday);
    const first = dayAt(source);
    const second = dayAt(target);
    const day = first ?? second;
    if (!day) return;
    if ((offline || !isOnline()) && (!first || !second)) {
      toast.error('Choose two training days while offline.');
      return;
    }
    const request = {
      requestId: crypto.randomUUID(),
      planId: week.planId,
      version: week.version,
      from: day.weekday,
      to: first ? target : source,
      dayId: day.id,
      targetDayId: first && second ? second.id : null,
    };
    retryRequest.current = request;
    void submit(request);
  }

  async function reorder(
    dayId: string,
    sectionId: string,
    sourceId: string,
    targetId: string,
  ) {
    if (
      !week ||
      state !== 'ready' ||
      offline ||
      !isOnline() ||
      queued ||
      sourceId === targetId
    )
      return;
    const section = week.days
      .find((day) => day.id === dayId)
      ?.sections.find((part) => part.id === sectionId);
    if (!section) return;
    const itemIds = section.items
      .filter((item) => 'exercise' in item)
      .map((item) => item.id);
    const from = itemIds.indexOf(sourceId);
    const to = itemIds.indexOf(targetId);
    if (from < 0 || to < 0) return;
    itemIds.splice(to, 0, itemIds.splice(from, 1)[0]);
    setState('saving');
    try {
      await reorderItems(userId, {
        planId: week.planId,
        dayId,
        sectionId,
        version: week.version,
        itemIds,
      });
      toast.success('Exercise order saved.');
      reload(true);
    } catch (err) {
      toast.error(
        err instanceof AccountApiError && err.status === 409
          ? 'Your plan changed on another device. Review the updated week.'
          : 'Could not confirm the exercise order. Refreshing your week.',
      );
      reload(true);
    }
  }

  async function reset() {
    if (!week || state !== 'ready' || offline || !isOnline() || queued) return;
    setState('saving');
    try {
      await resetPlan(userId, { planId: week.planId, version: week.version });
      toast.success('Recommended plan restored.');
    } catch (err) {
      toast.error(
        err instanceof AccountApiError && err.status === 409
          ? 'Your plan changed on another device. Review the updated week.'
          : 'Could not confirm the reset. Refreshing your plan.',
      );
    }
    setOpen(null);
    reload(true);
  }

  function retry() {
    if (retryRequest.current) void submit(retryRequest.current);
    // Reconnecting reloads the week by itself.
    else if (!isOnline()) void checkConnection();
    else reload();
  }

  return {
    days: week?.days,
    state,
    open,
    setOpen,
    move,
    reorder,
    reset,
    retry,
    offline,
    queued,
  };
}
