import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { AccountApiError } from '../../account/data/session';
import { loadWeek, swapDays, type Week, type SwapRequest } from './week';

type State =
  | 'loading'
  | 'ready'
  | 'saving'
  | 'refreshing'
  | 'retry-read'
  | 'retry-write'
  | 'signed-out'
  | 'empty';

export function useWeekSchedule() {
  const pending = useRef<Promise<Week> | null>(null);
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
    pending.current ??= loadWeek().finally(() => {
      pending.current = null;
    });
    pending.current
      .then((data) => {
        if (!active) return;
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
  }, [attempt]);

  async function submit(request: SwapRequest) {
    setState('saving');
    try {
      await swapDays(request);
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
      if (mounted.current) failed(err, true);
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

  return { days: week?.days, state, open, setOpen, move, retry };
}
