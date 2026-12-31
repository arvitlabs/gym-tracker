import { isOnline } from '@/lib/connection';
import { useState } from 'react';
import { Navigate, Link, useOutletContext } from 'react-router';
import { GripVertical, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { weekdays } from '../data/week';
import { useWeekSchedule } from '../data/useWeekSchedule';
import { useStartWorkout } from '../../start/startWorkoutContext';
import DayHandle from '../components/DayHandle';
import DayPicker from '../components/DayPicker';
import DayRow from '../components/DayRow';

export default function WeekPage() {
  const { userId } = useOutletContext<{ userId: string }>();
  const {
    days,
    state,
    open,
    setOpen,
    move,
    reorder,
    reset,
    retry,
    offline,
    queued,
  } = useWeekSchedule(userId);
  const { open: openStart } = useStartWorkout();
  const [confirmReset, setConfirmReset] = useState(false);
  const [source, setSource] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const training = weekdays.flatMap(
    (name) => days?.filter((d) => d.weekday === name.toUpperCase()) ?? [],
  );
  if (state === 'signed-out') return <Navigate to="/log-in" replace />;
  return (
    <main className="mx-auto max-w-lg px-5 pt-[max(1.5rem,var(--safe-top,env(safe-area-inset-top)))] pb-10">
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
            disabled={state !== 'ready' || offline || queued > 0}
            onClick={() => setConfirmReset(true)}
            aria-label="Reset to recommended"
            variant="outline"
            size="icon"
            className="size-11 rounded-xl border-workout-border-strong bg-transparent text-workout-soft disabled:opacity-75"
          >
            <RotateCcw aria-hidden />
          </Button>
          <Button
            asChild
            className="h-11 rounded-xl bg-workout-accent px-4 font-bold text-workout-on-accent hover:bg-workout-accent/90"
          >
            <Link to="/home">Done</Link>
          </Button>
        </div>
      </header>
      <Dialog open={confirmReset} onOpenChange={setConfirmReset}>
        <DialogContent
          showCloseButton={false}
          className="top-auto bottom-0 max-h-[85dvh] w-full max-w-lg translate-y-0 overflow-auto rounded-t-3xl rounded-b-none border-t border-workout-border bg-panel-workout p-5 pb-8 font-body text-workout-text"
        >
          <div
            aria-hidden
            className="mx-auto h-1 w-10 rounded-full bg-workout-border"
          />
          <DialogHeader>
            <DialogTitle className="font-display text-title font-bold uppercase">
              Reset to recommended?
            </DialogTitle>
            <DialogDescription className="text-body text-workout-soft">
              Your weekday and exercise order changes will be reset. Your
              workout history and exercise progress will stay.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="m-0 grid grid-cols-2 gap-2 border-0 bg-transparent p-0">
            <Button
              variant="outline"
              className="min-h-14 rounded-xl border-workout-border bg-workout text-body"
              onClick={() => setConfirmReset(false)}
            >
              Cancel
            </Button>
            <Button
              className="min-h-14 rounded-xl bg-workout-accent text-body text-workout-on-accent"
              onClick={() => {
                setConfirmReset(false);
                void reset();
              }}
            >
              Reset plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {(offline || queued > 0) && days && (
        <div
          role="status"
          className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-workout-border bg-panel-workout px-3 py-2 text-body"
        >
          <span>
            {offline ? 'Offline · Saved week' : 'Saved on this device'}
            {queued > 0 && ' · Pending sync (' + queued + ')'}
          </span>
          {state === 'ready' && (
            <Button
              variant="outline"
              className="min-h-11 bg-transparent"
              onClick={retry}
            >
              Retry
            </Button>
          )}
        </div>
      )}
      {(state === 'retry-read' || state === 'retry-write') && (
        <div role="alert" className="my-4 grid gap-2 text-body">
          {state === 'retry-write'
            ? 'We couldn’t confirm your move. Retry to check and save it once.'
            : days
              ? 'Could not refresh your schedule. Moving days is paused until you reload.'
              : isOnline()
                ? 'Could not load your week.'
                : 'Your plan isn’t on this phone yet. Connect to the internet once to download it.'}
          <Button className="min-h-11" onClick={retry}>
            Retry
          </Button>
        </div>
      )}
      {(state === 'loading' ||
        state === 'saving' ||
        state === 'refreshing') && (
        <p role="status" className="my-3 text-body">
          {state === 'saving'
            ? 'Saving your move…'
            : state === 'refreshing'
              ? 'Updating your week…'
              : 'Loading your week…'}
        </p>
      )}
      {state === 'empty' ? (
        <p className="my-6">
          You have no active plan.{' '}
          <Link className="underline" to="/onboarding">
            Set up a plan
          </Link>
        </p>
      ) : (
        days && (
          <>
            <p className="my-3 flex items-center gap-2 text-week-meta text-workout-muted">
              <GripVertical className="size-3.5 shrink-0" aria-hidden />
              {offline
                ? 'Swap two downloaded training days. Changes sync when you reconnect.'
                : 'Drag a grip to swap days, or tap it to choose a day. Changes save immediately.'}
            </p>
            <ul className="grid gap-2">
              {weekdays.map((name) => {
                const key = name.toUpperCase();
                const day = days.find((d) => d.weekday === key);
                return (
                  <DayRow
                    key={key}
                    highlighted={highlight === key}
                    canReorder={state === 'ready' && !offline && queued === 0}
                    onReorder={reorder}
                    handle={
                      <DayHandle
                        weekday={name}
                        disabled={state !== 'ready' || (offline && !day)}
                        onChoose={() => setSource(key)}
                        onHighlight={setHighlight}
                        onDropDay={(target) => move(key, target)}
                      />
                    }
                    weekday={name}
                    day={day}
                    number={
                      training.findIndex((entry) => entry.id === day?.id) + 1
                    }
                    onUseToday={
                      day && state === 'ready'
                        ? () => openStart({ dayId: day.id })
                        : undefined
                    }
                    open={open === day?.id}
                    onToggle={() => {
                      const id = day?.id;
                      setOpen(open === id ? null : (id ?? null));
                    }}
                  />
                );
              })}
            </ul>
            {source && state === 'ready' && (
              <DayPicker
                offline={offline}
                source={source}
                days={days}
                onMove={move}
                onClose={() => setSource(null)}
              />
            )}
          </>
        )
      )}
    </main>
  );
}
