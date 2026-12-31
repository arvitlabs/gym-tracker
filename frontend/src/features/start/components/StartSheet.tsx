import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Play, X } from 'lucide-react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  DialogClose,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToday } from '@/hooks/useToday';
import { isOnline } from '@/lib/connection';
import { networkFailure } from '../../plan/data/offlineWeek';
import { useWeekSchedule } from '../../plan/data/useWeekSchedule';
import { weekdays } from '../../plan/data/week';
import { shift, weekdayIndex } from '../../progress/data/trainingProgress';
import { useTrainingProgress } from '../../progress/data/useTrainingProgress';
import { activeWorkout, startWorkout } from '../../workout/data/activeWorkout';
import type { WorkoutDraft } from '../../workout/data/workoutDraft';
import { localDate, workoutDays } from '../../workout/data/workoutSummary';
import {
  byWeekday,
  choiceDetail,
  choiceNote,
  dayParts,
  draftActivity,
  draftParts,
  effectOf,
  weekdayName,
} from '../data/startChoices';
import type { StartRequest } from '../startWorkoutContext';
import WorkoutChoices from './WorkoutChoices';
import WorkoutPreview from './WorkoutPreview';

const secondary =
  'min-h-13 w-full rounded-2xl border-workout-border-strong bg-transparent text-body font-semibold text-workout-text hover:bg-workout-border hover:text-workout-text';

export default function StartSheet({
  userId,
  request,
  onStarted,
}: {
  userId: string;
  request: StartRequest;
  onStarted: () => void;
}) {
  const { days, state, retry, offline } = useWeekSchedule(userId);
  const now = useToday();
  const date = localDate(now);
  const progress = useTrainingProgress(userId, date);
  // Undefined until the phone's unfinished workout has been read.
  const [draft, setDraft] = useState<WorkoutDraft | null | undefined>();
  const [pickedId, setPickedId] = useState(request.dayId);
  const [choosing, setChoosing] = useState(Boolean(request.change));
  const [asking, setAsking] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let mounted = true;
    activeWorkout(userId)
      .then((value) => {
        if (mounted) setDraft(value);
      })
      .catch(() => {
        if (mounted) setError('Could not check your saved workout.');
      });
    return () => {
      mounted = false;
    };
  }, [userId]);

  const today = weekdays[(now.getDay() + 6) % 7].toUpperCase();
  const monday = shift(date, -weekdayIndex(date));
  // A running workout with enough activity is done once it is saved.
  const nearlyDone =
    draft && workoutDays(draft).some((entry) => entry >= monday)
      ? [draft.sourceDayId]
      : [];
  const week = {
    days: byWeekday(days ?? []),
    today,
    done: new Set([...progress.doneThisWeek, ...nearlyDone]),
    offline: offline || !isOnline(),
  };
  const scheduled = week.days.find((day) => day.weekday === today);
  const picked = week.days.find((day) => day.id === pickedId);
  const resume = draft && (!picked || picked.id === draft.sourceDayId);
  const day = resume ? undefined : (picked ?? scheduled);
  const effect = day && effectOf(day, week);
  const note = day && choiceNote(day, week);
  const activity = draft ? draftActivity(draft) : null;
  const parts = resume ? draftParts(draft) : day ? dayParts(day) : [];
  const mainCount =
    parts.find((part) => part.name === 'MAIN')?.moves.length ?? 0;
  const focus = resume ? draft.focus : day?.focus;
  const listOpen =
    week.days.length > 0 && draft !== undefined && (choosing || !focus);

  /** The heading names the new content, and the old control may be gone. */
  const show = (change: () => void) => {
    setError('');
    change();
    title.current?.focus();
  };

  async function start(keep?: boolean) {
    if (starting) return;
    if (resume) return onStarted();
    if (!day) return;
    if (activity?.logged && keep === undefined)
      return show(() => setAsking(true));
    setStarting(true);
    setError('');
    try {
      await startWorkout(userId, day.id, day.weekday, {
        move:
          effect === 'swap' || effect === 'move'
            ? { to: today, swapWith: scheduled?.id ?? null }
            : undefined,
        replace: draft ? { id: draft.id, keep: Boolean(keep) } : undefined,
      });
      if (keep && !isOnline())
        toast.success(`${draft?.focus} is saved on this phone.`);
      onStarted();
    } catch (failure) {
      setAsking(false);
      setError(
        networkFailure(failure)
          ? 'Could not reach the server. Try again.'
          : failure instanceof Error
            ? failure.message
            : 'Could not start your workout. Try again.',
      );
      retry();
    } finally {
      setStarting(false);
    }
  }

  const grip = (
    <span
      aria-hidden
      className="mx-auto h-1 w-10 shrink-0 rounded-full bg-workout-border-strong"
    />
  );
  const heading =
    'font-display text-week-title font-bold uppercase outline-none';

  if (asking && draft && activity)
    return (
      <>
        {grip}
        <DialogTitle ref={title} tabIndex={-1} className={heading}>
          Change workout?
        </DialogTitle>
        <DialogDescription className="text-body text-workout-soft">
          You’ve logged {activity.logged}{' '}
          {activity.logged === 1 ? 'exercise' : 'exercises'} in {draft.focus}.
          Save {activity.logged === 1 ? 'it' : 'them'} to your history before
          you start {focus}?
        </DialogDescription>
        <div className="grid gap-2">
          <DialogClose asChild>
            <Button
              disabled={starting}
              className="min-h-14 w-full rounded-2xl text-body font-bold"
            >
              Keep going
            </Button>
          </DialogClose>
          <Button
            variant="outline"
            disabled={starting}
            className={secondary}
            onClick={() => void start(true)}
          >
            Save it and change
          </Button>
          <Button
            variant="outline"
            disabled={starting}
            className={secondary}
            onClick={() => void start(false)}
          >
            Discard and change
          </Button>
        </div>
      </>
    );

  const kicker = resume
    ? 'Workout already started'
    : note
      ? 'Changed for today'
      : focus
        ? `Today · ${weekdayName(today)} · Day ${week.days.findIndex((entry) => entry.id === day?.id) + 1} of ${week.days.length}`
        : `Today · ${weekdayName(today)}`;
  const failedRead = state === 'retry-read' || state === 'retry-write';
  const summary = resume
    ? `${activity?.done} of ${activity?.total} exercises done`
    : focus
      ? `${mainCount} main ${mainCount === 1 ? 'exercise' : 'exercises'} · ${parts.map((part) => (part.name === 'WARMUP' ? 'warm-up' : part.name === 'COOLDOWN' ? 'stretch' : 'main')).join(', ')}`
      : listOpen
        ? 'Nothing is planned for today. Rest, or pick a workout.'
        : state === 'empty'
          ? 'You have no active plan yet.'
          : failedRead
            ? isOnline()
              ? 'Could not load your week.'
              : 'Your plan isn’t on this phone yet. Connect to the internet once to download it.'
            : 'Loading your week…';

  return (
    <>
      {grip}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={
              'text-label font-bold tracking-wider text-balance uppercase ' +
              (note ? 'text-workout-warmup' : 'text-workout-accent')
            }
          >
            {kicker}
          </p>
          <DialogTitle ref={title} tabIndex={-1} className={heading}>
            {focus ?? (listOpen ? 'Rest day' : 'Start a workout')}
          </DialogTitle>
          <DialogDescription
            role="status"
            className="mt-1 text-week-meta text-workout-muted"
          >
            {summary}
          </DialogDescription>
        </div>
        <DialogClose asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close"
            className="size-11 shrink-0 rounded-xl bg-workout text-workout-text hover:bg-workout-border hover:text-workout-text"
          >
            <X aria-hidden />
          </Button>
        </DialogClose>
      </div>
      {note && (
        <p className="flex items-center gap-2.5 rounded-xl border border-workout-warmup/40 bg-workout-warmup/10 px-3 py-2.5 text-body text-workout-warmup">
          <ArrowLeftRight aria-hidden className="size-[18px] shrink-0" />
          {note}
        </p>
      )}
      {listOpen ? (
        <WorkoutChoices
          days={week.days}
          today={today}
          selected={resume ? draft.sourceDayId : (day?.id ?? null)}
          detail={(entry) =>
            entry.id === draft?.sourceDayId
              ? 'In progress'
              : choiceDetail(entry, week)
          }
          onPick={(id) =>
            show(() => {
              setPickedId(id);
              setChoosing(false);
            })
          }
        />
      ) : (
        focus && <WorkoutPreview parts={parts} />
      )}
      {error && (
        <p role="alert" className="text-body text-red-300">
          {error}
        </p>
      )}
      {state === 'empty' && !resume && (
        <Button asChild className="min-h-14 rounded-2xl text-body font-bold">
          <Link to="/onboarding">Set up a plan</Link>
        </Button>
      )}
      {failedRead && !days && (
        <Button className="min-h-14 rounded-2xl font-bold" onClick={retry}>
          Try again
        </Button>
      )}
      {focus && (
        <div className="grid gap-2">
          <Button
            disabled={draft === undefined || !progress.phoneChecked || starting}
            onClick={() => void start()}
            className="min-h-15 w-full rounded-2xl bg-workout-accent font-display text-title font-bold uppercase text-workout-on-accent hover:bg-workout-accent/90"
          >
            <Play aria-hidden fill="currentColor" className="size-5" />
            {resume
              ? 'Resume workout'
              : starting
                ? 'Starting…'
                : note
                  ? 'Start this workout'
                  : 'Start workout'}
          </Button>
          {week.days.length > 0 && (
            <Button
              variant="outline"
              disabled={starting}
              className={secondary}
              onClick={() => show(() => setChoosing(!choosing))}
            >
              <ArrowLeftRight aria-hidden />
              {choosing ? 'Keep this workout' : 'Change workout'}
            </Button>
          )}
        </div>
      )}
    </>
  );
}
