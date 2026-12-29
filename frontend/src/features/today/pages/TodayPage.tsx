import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useOutletContext } from 'react-router';
import {
  CalendarDays,
  ChevronRight,
  Dumbbell,
  MapPin,
  Play,
  Footprints,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Account } from '../../account/data/session';
import { useWeekSchedule } from '../../plan/data/useWeekSchedule';
import { target, weekdays } from '../../plan/data/week';
import { activeWorkout, startWorkout } from '../../workout/data/activeWorkout';
import type { WorkoutDraft } from '../../workout/data/workoutDraft';

const sectionNames: Record<string, string> = {
  WARMUP: 'Warm-up',
  MAIN: 'Main workout',
  COOLDOWN: 'Cool-down',
};

function today() {
  return new Date();
}

export default function TodayPage() {
  const { userId, name } = useOutletContext<Account>();
  const navigate = useNavigate();
  const { days, state, retry, offline, queued } = useWeekSchedule(userId);
  const [now, setNow] = useState(today);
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

  useEffect(() => {
    const update = () => setNow(today());
    const nextMidnight = new Date(now);
    nextMidnight.setHours(24, 0, 0, 0);
    const timer = window.setTimeout(
      update,
      nextMidnight.getTime() - Date.now() + 50,
    );
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, [now.toDateString()]);

  if (state === 'signed-out') return <Navigate to="/log-in" replace />;

  const weekday = weekdays[(now.getDay() + 6) % 7];
  const scheduled = days?.find((day) => day.weekday === weekday.toUpperCase());
  const tomorrow = days?.find(
    (day) => day.weekday === weekdays[now.getDay() % 7].toUpperCase(),
  );
  const count = scheduled?.sections.reduce(
    (total, section) =>
      total + section.items.filter((item) => 'exercise' in item).length,
    0,
  );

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
        <h2 className="mt-2 font-display text-display uppercase">
          Hey, {name}
        </h2>
        <p className="mt-2 text-body text-workout-muted">
          {!days
            ? 'Checking your plan for today…'
            : scheduled
              ? 'Your workout for today is ready.'
              : 'Make time to recover today.'}
        </p>
      </div>

      {(offline || queued > 0) && days && (
        <p
          role="status"
          className="rounded-xl border border-workout-border bg-panel-workout p-3 text-body"
        >
          {offline
            ? 'Showing your saved plan offline.'
            : 'Schedule changes are syncing.'}
        </p>
      )}
      {draft && (!scheduled || draft.sourceDayId !== scheduled.id) && (
        <Button
          asChild
          className="min-h-14 w-full bg-workout-accent text-body font-bold text-[#1A0E06]"
        >
          <Link to="/workout">
            <Play aria-hidden /> Resume {draft.focus} workout
          </Link>
        </Button>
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
              : 'Could not load today’s plan.'}
          </p>
          <Button className="min-h-12" onClick={retry}>
            Try again
          </Button>
        </div>
      )}
      {state === 'empty' && (
        <div className="grid gap-3 rounded-2xl border border-workout-border bg-panel-workout p-5 text-body">
          <p>You have no active plan yet.</p>
          <Button asChild className="min-h-12 bg-workout-accent text-[#1A0E06]">
            <Link to="/onboarding">Set up a plan</Link>
          </Button>
        </div>
      )}

      {days &&
        state !== 'empty' &&
        (scheduled ? (
          <section
            aria-labelledby="today-focus"
            className="overflow-hidden rounded-2xl border border-workout-border bg-panel-workout"
          >
            <div className="p-4 sm:p-5">
              <p className="text-label font-bold tracking-wider text-workout-accent uppercase">
                Today · {weekday}
              </p>
              <h3
                id="today-focus"
                className="mt-1 font-display text-week-title font-bold uppercase"
              >
                {scheduled.focus}
              </h3>
              <p className="mt-1 text-body text-workout-muted">
                {count} {count === 1 ? 'exercise' : 'exercises'} · Gym
              </p>
            </div>
            <div className="border-t border-workout-border px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2 text-body font-semibold">
                <MapPin className="size-5 text-workout-accent" aria-hidden />{' '}
                Gym workout
              </div>
              <p className="mt-1 text-body text-workout-muted">
                Home workouts will be available when the home plan is ready.
              </p>
            </div>
            {scheduled.sections.map((section) => (
              <section
                key={section.id}
                className="border-t border-workout-border px-4 py-3 sm:px-5"
              >
                <h4 className="mb-2 text-label font-bold tracking-wider text-workout-accent uppercase">
                  {sectionNames[section.name] ?? section.name}
                </h4>
                <ul className="grid gap-2">
                  {section.items.map((item) => (
                    <li
                      key={item.id}
                      className="min-w-0 rounded-xl bg-workout p-3"
                    >
                      {'exercise' in item ? (
                        <Link
                          to={'/plan/exercises/' + item.id}
                          className="flex min-h-11 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-workout-accent"
                        >
                          <Dumbbell
                            className="size-5 shrink-0 text-workout-accent"
                            aria-hidden
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block text-body font-semibold">
                              {item.exercise.name}
                            </span>
                            <span className="block text-body text-workout-muted">
                              {target(item.dose)}
                            </span>
                          </span>
                          <ChevronRight
                            className="size-5 shrink-0 text-workout-muted"
                            aria-hidden
                          />
                        </Link>
                      ) : (
                        <p className="text-body">{item.cue}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <div className="border-t border-workout-border p-4 sm:p-5">
              <Button
                disabled={draft === undefined || starting}
                onClick={() => void begin(scheduled.id, scheduled.weekday)}
                className="min-h-14 w-full bg-workout-accent text-body font-bold text-[#1A0E06]"
              >
                <Play aria-hidden />{' '}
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

      {days && state !== 'empty' && (
        <Link
          to="/plan"
          className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-workout-border px-4 text-body focus-visible:outline-2 focus-visible:outline-workout-accent"
        >
          <span className="flex items-center gap-2">
            <CalendarDays className="size-5 text-workout-accent" aria-hidden />
            {tomorrow ? 'Tomorrow · ' + tomorrow.focus : 'View your week'}
          </span>
          <ChevronRight className="size-5 shrink-0" aria-hidden />
        </Link>
      )}
    </main>
  );
}
