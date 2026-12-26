import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { AccountApiError } from '../../account/data/session';
import { readSchedule, queueSwap, networkFailure } from './offlineWeek';
import { swapDays, type Week, type SwapRequest } from './week';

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
  const [offline, setOffline] = useState(!navigator.onLine);
  const [queued, setQueued] = useState(0);
  const pending = useRef<ReturnType<typeof readSchedule> | null>(null);
  const [week, setWeek] = useState<Week>();
  const [open, setOpen] = useState<string | null>(null);
  const [state, setState] = useState<State>('loading');
  const [attempt, setAttempt] = useState(0);
  const retryRequest = useRef<SwapRequest | null>(null);
  const mounted = useRef(false);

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
      reload();
    } else setState(writing ? 'retry-write' : 'retry-read');
  }

  function reload() {
    setState('refreshing');
    setAttempt((n) => n + 1);
  }

  useEffect(() => {
    mounted.current = true;
    let active = true;
    pending.current ??= readSchedule(
      userId,
      attempt ? 'refresh' : 'open',
    ).finally(() => {
      pending.current = null;
    });
    pending.current
      .then((result) => {
        if (!active || !result) return;
        setOffline(result.offline);
        setQueued(result.queued);
        if (result.conflict)
          toast.error(
            'Your schedule changed on another device. Offline changes could not be applied. Review the updated week.',
          );
        const data = result.week;
        setWeek(data);
        setState(data.days.length ? 'ready' : 'empty');
        if (!attempt)
          setOpen(
            (data.days.find((d) => d.weekday === 'TUESDAY') ?? data.days[0])
              ?.id ?? null,
          );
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
        navigator.onLine &&
        !document.hidden &&
        !pending.current &&
        !retryRequest.current
      )
        reload();
    }
    function disconnect() {
      setOffline(true);
    }
    window.addEventListener('online', reconnect);
    window.addEventListener('offline', disconnect);
    document.addEventListener('visibilitychange', reconnect);
    return () => {
      window.removeEventListener('online', reconnect);
      window.removeEventListener('offline', disconnect);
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
      if (offline || !navigator.onLine) return await saveLocally(request);
      await swapDays(request, userId);
      if (!mounted.current) return;
      retryRequest.current = null;
      toast.success(
        'Workout moved to ' +
          request.to[0] +
          request.to.slice(1).toLowerCase() +
          '.',
      );
      reload();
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
    if ((offline || !navigator.onLine) && (!first || !second)) {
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

  function retry() {
    if (retryRequest.current) void submit(retryRequest.current);
    else reload();
  }

  return {
    days: week?.days,
    state,
    open,
    setOpen,
    move,
    retry,
    offline,
    queued,
  };
}
