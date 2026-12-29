import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useOutletContext } from 'react-router';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  List,
  MapPin,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Account } from '../../account/data/session';
import { target } from '../../plan/data/week';
import {
  activeWorkout,
  discardWorkout,
  saveActiveDuration,
  selectWorkoutExercise,
} from '../data/activeWorkout';
import type { WorkoutDraft } from '../data/workoutDraft';

const labels: Record<string, string> = {
  WARMUP: 'Warm-up',
  MAIN: 'Main workout',
  COOLDOWN: 'Cool-down',
};

function clock(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return (
    String(minutes).padStart(2, '0') +
    ':' +
    String(seconds % 60).padStart(2, '0')
  );
}

export default function WorkoutPage() {
  const { userId } = useOutletContext<Account>();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<WorkoutDraft | null | undefined>();
  const [seconds, setSeconds] = useState(0);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [error, setError] = useState('');
  const [selectionError, setSelectionError] = useState('');
  const elapsed = useRef(0);
  const lastSaved = useRef(0);
  const started = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;
    activeWorkout(userId)
      .then((value) => {
        if (!mounted) return;
        if (value?.currentExerciseId) {
          const exercises = value.sections.flatMap((section) =>
            section.items.filter((item) => 'sourcePlanItemId' in item),
          );
          const index = exercises.findIndex(
            (item) => item.id === value.currentExerciseId,
          );
          setSelectedIndex(Math.max(index, 0));
        }
        setDraft(value);
      })
      .catch(() => {
        if (mounted) setError('Could not open your saved workout.');
      });
    return () => {
      mounted = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!draft) return;
    elapsed.current = Math.max(elapsed.current, draft.activeMs);
    lastSaved.current = Math.max(lastSaved.current, draft.activeMs);
    setSeconds(Math.floor(elapsed.current / 1000));
    const pause = () => {
      if (started.current === null) return;
      elapsed.current += performance.now() - started.current;
      started.current = null;
      setSeconds(Math.floor(elapsed.current / 1000));
      lastSaved.current = elapsed.current;
      void saveActiveDuration(userId, draft.id, elapsed.current);
    };
    const resume = () => {
      if (!document.hidden && !listOpen && started.current === null)
        started.current = performance.now();
    };
    const visible = () => {
      if (document.hidden) pause();
      else resume();
    };
    resume();
    const timer = window.setInterval(() => {
      if (started.current !== null) {
        const total = elapsed.current + performance.now() - started.current;
        setSeconds(Math.floor(total / 1000));
        if (total - lastSaved.current >= 5000) {
          lastSaved.current = total;
          void saveActiveDuration(userId, draft.id, total);
        }
      }
    }, 250);
    document.addEventListener('visibilitychange', visible);
    return () => {
      pause();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [draft?.id, userId, listOpen]);

  if (!draft && !error) {
    if (draft === null) return <Navigate to="/home" replace />;
    return (
      <main className="p-5 text-body" role="status">
        Opening your workout…
      </main>
    );
  }
  if (error)
    return (
      <main className="mx-auto grid max-w-lg gap-4 p-5 text-body" role="alert">
        <p>{error}</p>
        <Button asChild>
          <Link to="/home">Back to Today</Link>
        </Button>
      </main>
    );
  if (!draft) return null;
  const movements = draft.sections.flatMap((section) =>
    section.items.flatMap((item) => ('cue' in item ? [] : [{ section, item }])),
  );
  const current = movements[Math.min(selectedIndex, movements.length - 1)];
  function chooseExercise(index: number) {
    const next = movements[index];
    if (!draft || !next) return;
    setSelectedIndex(index);
    setSelectionError('');
    void selectWorkoutExercise(userId, draft.id, next.item.id).catch(() => {
      setSelectionError(
        'Could not save your place. Please choose the exercise again.',
      );
    });
  }

  return (
    <main className="min-h-dvh bg-workout pb-12 font-body text-workout-text">
      <header className="sticky top-0 z-10 border-b border-workout-border bg-workout px-4 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-lg items-center gap-3 py-2">
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="size-11 shrink-0"
            aria-label="Pause and exit"
          >
            <Link to="/home">
              <ArrowLeft aria-hidden />
            </Link>
          </Button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-label text-workout-muted">
              {draft.focus} · {draft.location === 'GYM' ? 'Gym' : 'Home'}
            </p>
            <p
              role="timer"
              aria-label="Workout time"
              className="font-display text-title font-bold"
            >
              {clock(seconds)}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-11 shrink-0 text-workout-muted"
            aria-label="All exercises"
            onClick={() => setListOpen(true)}
          >
            <List aria-hidden />
          </Button>
        </div>
      </header>
      <div className="mx-auto max-w-lg space-y-5 px-5 py-6">
        <div>
          <p className="text-label font-semibold tracking-wider text-workout-accent uppercase">
            Workout in progress
          </p>
          <h1 className="mt-1 font-display text-week-title font-bold uppercase">
            {draft.focus}
          </h1>
          <p className="mt-2 flex items-center gap-2 text-body text-workout-muted">
            <MapPin className="size-5" aria-hidden />
            {draft.location === 'GYM' ? 'Gym' : 'Home'} · Started{' '}
            {new Intl.DateTimeFormat(undefined, {
              hour: 'numeric',
              minute: '2-digit',
            }).format(new Date(draft.startedAt))}
          </p>
        </div>
        {current ? (
          <section aria-label="Current exercise" className="space-y-4">
            <p className="flex justify-between gap-3 text-label font-bold tracking-wider text-workout-accent uppercase">
              <span>
                {labels[current.section.name] ?? current.section.name}
              </span>
              <span>
                Exercise {selectedIndex + 1} of {movements.length}
              </span>
            </p>
            <div
              role="img"
              aria-label={
                'Movement demonstration pending for ' +
                current.item.nameSnapshot
              }
              className="grid min-h-44 place-items-center rounded-2xl border border-workout-border bg-panel-workout text-body text-workout-muted"
            >
              <span className="flex flex-col items-center gap-2">
                <Dumbbell className="size-10" aria-hidden />
                Movement guide pending
              </span>
            </div>
            <div className="rounded-2xl border border-workout-border bg-panel-workout p-4">
              <h2 className="font-display text-week-title font-bold uppercase">
                {current.item.nameSnapshot}
              </h2>
              <p className="mt-2 text-body text-workout-muted">
                {target(current.item.targetSnapshot) ||
                  'Complete this movement'}
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="min-h-12 flex-1 border-workout-border bg-panel-workout text-body"
                disabled={selectedIndex === 0}
                onClick={() => chooseExercise(selectedIndex - 1)}
              >
                <ChevronLeft aria-hidden />
                Previous
              </Button>
              <Button
                className="min-h-12 flex-1 bg-workout-accent text-body text-[#1A0E06]"
                disabled={selectedIndex >= movements.length - 1}
                onClick={() => chooseExercise(selectedIndex + 1)}
              >
                Next
                <ChevronRight aria-hidden />
              </Button>
            </div>
          </section>
        ) : (
          <p role="alert" className="text-body">
            This workout has no exercises to show.
          </p>
        )}
        {selectionError && (
          <p role="alert" className="text-body text-red-300">
            {selectionError}
          </p>
        )}
        <p className="text-body text-workout-muted">
          Set logging is not available yet. You can leave and resume this
          workout on this phone.
        </p>
        <Button
          variant="ghost"
          className="min-h-12 text-body text-workout-muted"
          onClick={() => setConfirmDiscard(true)}
        >
          <Trash2 aria-hidden />
          Discard workout
        </Button>
      </div>
      <Dialog open={listOpen} onOpenChange={setListOpen}>
        <DialogContent className="max-h-[85dvh] max-w-lg overflow-y-auto border-workout-border bg-panel-workout text-workout-text">
          <DialogHeader>
            <DialogTitle className="font-display text-title">
              Today’s workout
            </DialogTitle>
            <DialogDescription>Choose an exercise to view.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            {draft.sections.map((section) => (
              <section key={section.id}>
                <h2 className="mb-2 text-label font-bold uppercase text-workout-accent">
                  {labels[section.name] ?? section.name}
                </h2>
                <div className="grid gap-2">
                  {section.items.map((item) => {
                    if ('cue' in item)
                      return (
                        <p
                          key={item.id}
                          className="rounded-xl bg-workout p-3 text-body text-workout-muted"
                        >
                          {item.cue}
                        </p>
                      );
                    const index = movements.findIndex(
                      (entry) => entry.item.id === item.id,
                    );
                    return (
                      <Button
                        key={item.id}
                        variant="outline"
                        className="h-auto min-h-12 justify-start whitespace-normal border-workout-border bg-workout p-3 text-left text-body"
                        onClick={() => {
                          chooseExercise(index);
                          setListOpen(false);
                        }}
                      >
                        <Dumbbell aria-hidden />
                        {item.nameSnapshot}
                      </Button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <DialogContent className="max-w-sm border-workout-border bg-panel-workout text-workout-text">
          <DialogHeader>
            <DialogTitle>Discard this workout?</DialogTitle>
            <DialogDescription>
              Your current workout draft will be removed from this phone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDiscard(false)}>
              Keep workout
            </Button>
            <Button
              onClick={async () => {
                await discardWorkout(userId, draft.id);
                navigate('/home', { replace: true });
              }}
            >
              Discard
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
