import { useEffect, useRef, useState } from 'react';
import { Navigate, Link } from 'react-router';
import { GripVertical, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AccountApiError } from '../../account/data/session';
import { loadWeek, weekdays, type WorkoutDay } from '../data/week';
import DayRow from '../components/DayRow';

export default function WeekPage() {
  const pending = useRef<Promise<WorkoutDay[]> | null>(null);
  const [days, setDays] = useState<WorkoutDay[]>();
  const [open, setOpen] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [signedOut, setSignedOut] = useState(false);
  useEffect(() => {
    let active = true;
    // Reuse the in-flight read when React replays the effect on mount.
    pending.current ??= loadWeek().finally(() => {
      pending.current = null;
    });
    pending.current
      .then((data) => {
        if (active) {
          setDays(data);
          setOpen(
            data.find((d) => d.weekday === 'TUESDAY')?.weekday ??
              data[0]?.weekday ??
              null,
          );
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof AccountApiError && err.status === 401)
          setSignedOut(true);
        else if (err instanceof AccountApiError && err.status === 404)
          setDays([]);
        else setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  if (signedOut) return <Navigate to="/log-in" replace />;
  return (
    <main className="mx-auto max-w-lg px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-10">
      <header className="flex items-center justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-week-meta font-semibold tracking-widest text-workout-accent uppercase">
            Planning
          </span>
          <h1 className="font-display text-week-title font-bold uppercase">
            Your week
          </h1>
        </div>
        <div className="flex gap-1.5">
          <Button
            disabled
            aria-label="Reset to recommended"
            variant="outline"
            size="icon"
            className="size-11 rounded-xl border-[#3A3B35] bg-transparent text-[#C9C7BE] disabled:opacity-75"
          >
            <RotateCcw aria-hidden />
          </Button>
          <Button
            asChild
            className="h-11 rounded-xl bg-workout-accent px-4 font-bold text-[#1A0E06] hover:bg-workout-accent/90"
          >
            <Link to="/home">Done</Link>
          </Button>
        </div>
      </header>
      {failed ? (
        <div className="my-6" role="alert">
          Could not load your week.{' '}
          <Button
            onClick={() => {
              setFailed(false);
              setAttempt((n) => n + 1);
            }}
          >
            Retry
          </Button>
        </div>
      ) : !days ? (
        <p className="my-6" role="status">
          Loading your week…
        </p>
      ) : !days.length ? (
        <p className="my-6">
          You have no active plan.{' '}
          <Link className="underline" to="/onboarding">
            Set up a plan
          </Link>
        </p>
      ) : (
        <>
          <p className="my-3 flex items-center gap-2 text-week-meta text-workout-muted">
            <GripVertical className="size-3.5 shrink-0" aria-hidden />
            Tap a training day to see its exercises. Tap any exercise for
            instructions.
          </p>
          <ul className="grid gap-2">
            {weekdays.map((name) => {
              const key = name.toUpperCase();
              return (
                <DayRow
                  key={key}
                  weekday={name}
                  day={days.find((d) => d.weekday === key)}
                  open={open === key}
                  onToggle={() => setOpen(open === key ? null : key)}
                />
              );
            })}
          </ul>
        </>
      )}
    </main>
  );
}
