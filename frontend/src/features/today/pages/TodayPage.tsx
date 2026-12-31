import { isOnline } from '@/lib/connection';
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useOutletContext } from 'react-router';
import {
  ArrowLeftRight,
  CalendarDays,
  Check,
  ChevronRight,
  Dumbbell,
  MapPin,
  Play,
  Footprints,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Account } from '../../account/data/session';
import { useStartWorkout } from '../../start/startWorkoutContext';
import { useWeekSchedule } from '../../plan/data/useWeekSchedule';
import { target, weekdays, type Movement } from '../../plan/data/week';
import { useToday } from '@/hooks/useToday';
import TodayProgress from '../../progress/components/TodayProgress';
import { useTrainingProgress } from '../../progress/data/useTrainingProgress';
import { localDate } from '../../workout/data/workoutSummary';
import UnsyncedWorkouts from '../../workout/components/UnsyncedWorkouts';
import { activeWorkout, startWorkout } from '../../workout/data/activeWorkout';
import {
  currentWorkoutExercise,
  type WorkoutDraft,
} from '../../workout/data/workoutDraft';

export default function TodayPage() {
  const { userId, name } = useOutletContext<Account>();
  const navigate = useNavigate();
  const { days, state, retry, offline, queued } = useWeekSchedule(userId);
  const now = useToday();
  const today = localDate(now);
  const progress = useTrainingProgress(userId, today);
  const { open: openStart } = useStartWorkout();
  const [draft, setDraft] = useState<WorkoutDraft | null | undefined>();
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState('');

  useEffect(() => {
    let mounted = true;
    const read = () => {
      void activeWorkout(userId)
        .then((value) => {
          if (mounted) setDraft(value);
        })
        .catch(() => {
          if (mounted) setStartError('Could not check your saved workout.');
        });
    };
    read();
    window.addEventListener('gym-workout-updated', read);
    return () => {
      mounted = false;
      window.removeEventListener('gym-workout-updated', read);
    };
  }, [userId]);

  async function begin(dayId: string, weekday: string) {
    if (starting) return;
    if (draft) return navigate('/workout');
    setStarting(true);
    setStartError('');
    try {
      await startWorkout(userId, dayId, weekday);
      navigate('/workout');
    } catch (error) {
      setStartError(
        error instanceof Error
          ? error.message
          : 'Could not start your workout. Try again.',
      );
      retry();
    } finally {
      setStarting(false);
    }
  }

  if (state === 'signed-out') return <Navigate to="/log-in" replace />;

  const weekday = weekdays[(now.getDay() + 6) % 7];
  const scheduled = days?.find((day) => day.weekday === weekday.toUpperCase());
  const finished = draft
    ? undefined
    : progress.finishedToday.find(
        (workout) => workout.sourceDayId === scheduled?.id,
      );
  const tomorrow = days?.find(
    (day) => day.weekday === weekdays[now.getDay() % 7].toUpperCase(),
  );
  const firstPlanned =
    scheduled?.sections
      .find((section) => section.name === 'MAIN')
      ?.items.find((item): item is Movement => 'exercise' in item) ??
    scheduled?.sections
      .flatMap((section) => section.items)
      .find((item): item is Movement => 'exercise' in item);
  const number =
    weekdays
      .filter((name) => days?.some((day) => day.weekday === name.toUpperCase()))
      .indexOf(weekday) + 1;
  const current = draft ? currentWorkoutExercise(draft) : null;
  const dayName = (date: Date) =>
    new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      timeZone: draft?.timeZone,
    }).format(date);
  const startDate = draft && dayName(new Date(draft.startedAt));
  // An unfinished workout can stay open across midnight.
  const startedDay = startDate !== dayName(now) ? startDate : null;
  const focus = draft?.focus ?? scheduled?.focus;
  const count = draft
    ? (draft.sections
        .find((section) => section.name === 'MAIN')
        ?.items.filter((item) => 'sourcePlanItemId' in item).length ?? 0)
    : (scheduled?.sections
        .find((section) => section.name === 'MAIN')
        ?.items.filter((item) => 'exercise' in item).length ?? 0);
  const previewName = current?.nameSnapshot ?? firstPlanned?.exercise.name;
  const previewTarget = current
    ? target(current.targetSnapshot)
    : target(firstPlanned?.dose ?? null);

  return (
    <main className="mx-auto max-w-lg space-y-5 px-5 pt-5 pb-10">
      <div>
        <p className="text-label font-semibold tracking-wider text-workout-accent uppercase">
          {new Intl.DateTimeFormat(undefined, {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
          }).format(now)}
        </p>
        <h2 className="mt-1 font-display text-week-title font-bold uppercase">
          Hey, {name}
        </h2>
        <p className="mt-2 text-body text-workout-muted">
          {draft
            ? 'Pick up where you left off.'
            : !days
              ? 'Checking your plan for today…'
              : finished
                ? 'Today’s workout is done. Nice work.'
                : scheduled
                  ? 'Your workout for today is ready.'
                  : 'Make time to recover today.'}
        </p>
      </div>

      <TodayProgress
        progress={progress}
        today={today}
        workoutToday={
          Boolean(scheduled) && !finished && !progress.days.has(today)
        }
      />
      <UnsyncedWorkouts userId={userId} />
      {!offline && queued > 0 && days && (
        <p
          role="status"
          className="rounded-xl border border-workout-border bg-panel-workout p-3 text-body"
        >
          Schedule changes are syncing.
        </p>
      )}
      {startError && (
        <p role="alert" className="text-body text-red-300">
          {startError}
        </p>
      )}
      {(state === 'loading' || state === 'refreshing') && !days && (
        <p role="status" className="text-body">
          Loading today’s plan…
        </p>
      )}
      {(state === 'retry-read' || state === 'retry-write') && (
        <div
          role="alert"
          className="grid gap-3 rounded-2xl border border-workout-border bg-panel-workout p-4 text-body"
        >
          <p>
            {days
              ? 'Could not refresh today’s plan.'
              : isOnline()
                ? 'Could not load today’s plan.'
                : 'Your plan isn’t on this phone yet. Connect to the internet once to download it.'}
          </p>
          <Button className="min-h-12" onClick={retry}>
            Try again
          </Button>
        </div>
      )}
      {state === 'empty' && !draft && (
        <div className="grid gap-3 rounded-2xl border border-workout-border bg-panel-workout p-5 text-body">
          <p>You have no active plan yet.</p>
          <Button
            asChild
            className="min-h-12 bg-workout-accent text-workout-on-accent"
          >
            <Link to="/onboarding">Set up a plan</Link>
          </Button>
        </div>
      )}

      {(draft || (days && state !== 'empty')) &&
        (focus ? (
          <section
            aria-labelledby="today-focus"
            className="overflow-hidden rounded-2xl border border-workout-border bg-panel-workout"
          >
            <div className="p-4 sm:p-5">
              <p className="text-label font-bold tracking-wider text-workout-accent uppercase">
                {draft
                  ? 'Workout in progress'
                  : finished
                    ? 'Done today'
                    : `Today · Day ${number} of ${days?.length}`}
              </p>
              <h3
                id="today-focus"
                className="mt-1 font-display text-week-title font-bold uppercase"
              >
                {focus}
              </h3>
              <p className="mt-1 text-body text-workout-muted">
                {count} main {count === 1 ? 'exercise' : 'exercises'} · Gym
              </p>
              {startedDay && (
                <p className="text-body text-workout-muted">
                  Started {startedDay}
                </p>
              )}
            </div>
            {!finished && (
              <div className="border-t border-workout-border px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2 text-body font-semibold">
                  <MapPin className="size-5 text-workout-accent" aria-hidden />{' '}
                  Gym workout
                </div>
                <p className="mt-1 text-body text-workout-muted">
                  Home workouts will be available when the home plan is ready.
                </p>
              </div>
            )}
            {previewName && !finished && (
              <Link
                to={draft ? '/workout' : '/plan/exercises/' + firstPlanned!.id}
                className="flex min-h-16 items-center gap-3 border-t border-workout-border px-4 py-3 text-body focus-visible:outline-2 focus-visible:outline-workout-accent sm:px-5"
              >
                <Dumbbell
                  className="size-6 shrink-0 text-workout-accent"
                  aria-hidden
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-label font-semibold text-workout-muted">
                    {draft ? 'Up now' : 'Starts with'}
                  </span>
                  <span className="block font-semibold">{previewName}</span>
                  {previewTarget && (
                    <span className="block text-workout-muted">
                      {previewTarget}
                    </span>
                  )}
                </span>
                <ChevronRight
                  className="size-5 shrink-0 text-workout-muted"
                  aria-hidden
                />
              </Link>
            )}
            <div className="border-t border-workout-border p-4 sm:p-5">
              {finished ? (
                <Button
                  asChild
                  variant="outline"
                  className="min-h-14 w-full rounded-2xl border-workout-accent bg-transparent text-body font-semibold text-workout-accent hover:bg-workout hover:text-workout-accent"
                >
                  <Link to={'/workout/complete/' + finished.id}>
                    <Check aria-hidden /> View summary
                  </Link>
                </Button>
              ) : (
                <>
                  <Button
                    disabled={
                      draft === undefined || !progress.phoneChecked || starting
                    }
                    onClick={() => {
                      if (draft) navigate('/workout');
                      else if (scheduled)
                        void begin(scheduled.id, scheduled.weekday);
                    }}
                    className="min-h-15 w-full rounded-2xl bg-workout-accent font-display text-title font-bold uppercase text-workout-on-accent hover:bg-workout-accent/90"
                  >
                    <Play aria-hidden fill="currentColor" className="size-5" />{' '}
                    {draft
                      ? 'Resume workout'
                      : starting
                        ? 'Starting…'
                        : 'Start workout'}
                  </Button>
                  <p className="mt-2 text-center text-body text-workout-muted">
                    {draft
                      ? 'Your current workout is saved on this phone.'
                      : 'Your location and exercise targets are saved when you start.'}
                  </p>
                  {days && state !== 'empty' && (
                    <Button
                      variant="outline"
                      aria-haspopup="dialog"
                      onClick={() => openStart({ change: true })}
                      className="mt-3 min-h-13 w-full rounded-2xl border-workout-border-strong bg-transparent text-body font-semibold text-workout-text hover:bg-workout-border hover:text-workout-text"
                    >
                      <ArrowLeftRight aria-hidden /> Change workout
                    </Button>
                  )}
                </>
              )}
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-workout-border bg-panel-workout p-5">
            <Footprints
              className="mb-3 size-8 text-workout-accent"
              aria-hidden
            />
            <h3 className="font-display text-week-title font-bold uppercase">
              Rest day
            </h3>
            <p className="mt-2 text-body text-workout-muted">
              Take an easy walk if you feel like it. There is no workout to log
              today.
            </p>
          </section>
        ))}

      {draft && !scheduled && days && state !== 'empty' && (
        <section className="rounded-2xl border border-workout-border bg-panel-workout p-5">
          <Footprints className="mb-3 size-8 text-workout-accent" aria-hidden />
          <h3 className="font-display text-week-title font-bold uppercase">
            Rest day
          </h3>
          <p className="mt-2 text-body text-workout-muted">
            Take an easy walk if you feel like it. There is no scheduled workout
            to log today.
          </p>
        </section>
      )}

      {draft && scheduled && draft.sourceDayId !== scheduled.id && (
        <p className="text-body text-workout-muted">
          Today’s {scheduled.focus} plan is ready after you finish or discard
          your current workout.
        </p>
      )}

      {days && state !== 'empty' && (
        <Link
          to="/plan"
          className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-workout-border px-4 py-2 text-body focus-visible:outline-2 focus-visible:outline-workout-accent"
        >
          <span className="flex items-center gap-2">
            <CalendarDays className="size-5 text-workout-accent" aria-hidden />
            {tomorrow ? (
              <>
                <span className="text-label tracking-wider text-workout-muted uppercase">
                  Tomorrow
                </span>{' '}
                <span className="font-semibold">{tomorrow.focus}</span>
              </>
            ) : (
              'View your week'
            )}
          </span>
          <ChevronRight className="size-5 shrink-0" aria-hidden />
        </Link>
      )}
    </main>
  );
}
