import { useEffect, useRef, useState } from 'react';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useOutletContext,
} from 'react-router';
import {
  ArrowLeftRight,
  Check,
  ChevronLeft,
  ChevronRight,
  List,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Account } from '../../account/data/session';
import { sectionInfo, target } from '../../plan/data/week';
import { useStartWorkout } from '../../start/startWorkoutContext';
import {
  activeWorkout,
  addWorkoutSet,
  discardWorkout,
  finishWorkout,
  removeWorkoutSet,
  saveActiveDuration,
  saveWorkoutSet,
  selectWorkoutExercise,
  toggleWorkoutItem,
} from '../data/activeWorkout';
import ConfirmSheet from '../components/ConfirmSheet';
import SetLogger, { setInputs, type SetInputs } from '../components/SetLogger';
import WorkoutList from '../components/WorkoutList';
import WorkoutProgress from '../components/WorkoutProgress';
import {
  maxReps,
  workoutExerciseDone,
  workoutMovements,
  type WorkoutDraft,
  type WorkoutExerciseDraft,
  type WorkoutSetDraft,
} from '../data/workoutDraft';

function clock(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return (
    String(minutes).padStart(2, '0') +
    ':' +
    String(seconds % 60).padStart(2, '0')
  );
}

function valuesFor(exercise: WorkoutExerciseDraft, inputs: SetInputs) {
  const reps = inputs.reps.trim();
  const weight = inputs.weight.trim();
  const errors: { reps?: string; weight?: string } = {};
  if (
    reps &&
    (!/^\d+$/.test(reps) ||
      !Number.isSafeInteger(Number(reps)) ||
      Number(reps) < 1)
  )
    errors.reps = 'Enter a whole number of reps above zero.';
  else if (reps && Number(reps) > maxReps)
    errors.reps = `Enter ${maxReps} reps or fewer.`;
  if (
    exercise.loggingMethod === 'REPS_WEIGHT' &&
    weight &&
    !/^(?:0|[1-9]\d{0,4})(?:\.\d{1,2})?$/.test(weight)
  )
    errors.weight = 'Enter a weight from 0 to 99999.99 kg.';
  return {
    values: {
      reps: reps && !errors.reps ? Number(reps) : null,
      weightKg:
        exercise.loggingMethod === 'REPS_WEIGHT' && weight && !errors.weight
          ? weight
          : null,
    },
    errors,
  };
}

/** Changing workout opens this page again, so the new one starts clean. */
export default function WorkoutPage() {
  const { key } = useLocation();
  return <ActiveWorkout key={key} />;
}

function ActiveWorkout() {
  const { userId } = useOutletContext<Account>();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<WorkoutDraft | null | undefined>();
  const [seconds, setSeconds] = useState(0);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const { open: openStart, isOpen: startOpen } = useStartWorkout();
  const paused = listOpen || startOpen;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [error, setError] = useState('');
  const [selectionError, setSelectionError] = useState('');
  const [edits, setEdits] = useState<Record<string, SetInputs>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loggingError, setLoggingError] = useState('');
  const [discardError, setDiscardError] = useState('');
  const [saving, setSaving] = useState(false);
  const [finishing, setFinishing] = useState(false);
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
    const save = (total: number) => {
      lastSaved.current = total;
      saveActiveDuration(userId, draft.id, total).catch(() =>
        setLoggingError(
          'Could not save your workout time. Check your phone’s storage.',
        ),
      );
    };
    const pause = () => {
      if (started.current === null) return;
      elapsed.current += performance.now() - started.current;
      started.current = null;
      setSeconds(Math.floor(elapsed.current / 1000));
      save(elapsed.current);
    };
    const resume = () => {
      if (!document.hidden && !paused && started.current === null)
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
        if (total - lastSaved.current >= 5000) save(total);
      }
    }, 250);
    document.addEventListener('visibilitychange', visible);
    return () => {
      pause();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [draft?.id, userId, paused]);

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
        <Button asChild className="min-h-12 text-body">
          <Link to="/home">Back to Today</Link>
        </Button>
      </main>
    );
  if (!draft) return null;
  const movements = workoutMovements(draft);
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

  function changeSet(
    exercise: WorkoutExerciseDraft,
    set: WorkoutSetDraft,
    field: keyof SetInputs,
    value: string,
  ) {
    if (!draft) return;
    const next = { ...(edits[set.id] ?? setInputs(set)), [field]: value };
    setEdits((previous) => ({ ...previous, [set.id]: next }));
    const parsed = valuesFor(exercise, next);
    setFieldErrors((previous) => ({
      ...previous,
      [set.id + '-reps']: parsed.errors.reps ?? '',
      [set.id + '-weight']: parsed.errors.weight ?? '',
    }));
    if (parsed.errors.reps || parsed.errors.weight) return;
    setLoggingError('');
    void saveWorkoutSet(userId, draft.id, exercise.id, set.id, parsed.values)
      .then((updated) => setDraft(updated))
      .catch(() => setLoggingError('Could not save this set. Try again.'));
  }

  async function logSet(exercise: WorkoutExerciseDraft, set: WorkoutSetDraft) {
    if (!draft || saving) return;
    const parsed = valuesFor(exercise, edits[set.id] ?? setInputs(set));
    const errors = {
      reps:
        parsed.errors.reps ??
        (set.doneAt || parsed.values.reps !== null
          ? ''
          : 'Enter actual reps before logging.'),
      weight:
        parsed.errors.weight ??
        (set.doneAt ||
        exercise.loggingMethod !== 'REPS_WEIGHT' ||
        parsed.values.weightKg !== null
          ? ''
          : 'Enter actual weight before logging.'),
    };
    setFieldErrors((previous) => ({
      ...previous,
      [set.id + '-reps']: errors.reps,
      [set.id + '-weight']: errors.weight,
    }));
    if (errors.reps || errors.weight) return;
    setSaving(true);
    setLoggingError('');
    try {
      setDraft(
        await saveWorkoutSet(
          userId,
          draft.id,
          exercise.id,
          set.id,
          parsed.values,
          set.doneAt ? 'unlog' : 'log',
        ),
      );
    } catch {
      setLoggingError('Could not save this set. Try again.');
    } finally {
      setSaving(false);
    }
  }

  async function changeItem(action: () => Promise<WorkoutDraft>) {
    if (saving) return;
    setSaving(true);
    setLoggingError('');
    try {
      setDraft(await action());
    } catch {
      setLoggingError('Could not save your workout. Try again.');
    } finally {
      setSaving(false);
    }
  }

  async function discard() {
    if (!draft) return;
    try {
      await discardWorkout(userId, draft.id);
      navigate('/home', { replace: true });
    } catch {
      setDiscardError('Could not discard this workout. Try again.');
    }
  }

  async function finish() {
    if (!draft || finishing || saving) return;
    setFinishing(true);
    setConfirmFinish(false);
    setLoggingError('');
    if (started.current !== null) {
      elapsed.current += performance.now() - started.current;
      started.current = null;
    }
    try {
      await finishWorkout(userId, draft.id, elapsed.current);
      navigate('/workout/complete/' + draft.id, { replace: true });
    } catch {
      setLoggingError(
        'Could not save the completed workout. Your draft is still here; try again.',
      );
      if (!document.hidden) started.current = performance.now();
      setFinishing(false);
    }
  }

  const completedCount = movements.filter((entry) =>
    workoutExerciseDone(entry.item),
  ).length;
  const currentSection = current?.section.name ?? '';
  const currentSectionMovements = movements.filter(
    (entry) => entry.section.name === currentSection,
  );
  const sectionPosition = current
    ? currentSectionMovements.findIndex(
        (entry) => entry.item.id === current.item.id,
      ) + 1
    : 0;
  const remaining = movements.length - completedCount;
  const nextMovement = movements[selectedIndex + 1];
  const { title: sectionTitle, color: sectionColor } =
    sectionInfo(currentSection);

  return (
    <main className="flex h-full flex-col overflow-hidden bg-workout font-body text-workout-text">
      <header className="z-10 shrink-0 bg-workout px-5 pt-[max(0.75rem,var(--safe-top,env(safe-area-inset-top)))] pb-3">
        <div className="mx-auto max-w-lg space-y-3">
          <div className="flex items-center justify-between gap-3">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="size-11 shrink-0 rounded-xl bg-panel-workout text-workout-text hover:bg-workout-border hover:text-workout-text"
              aria-label="Pause and exit"
            >
              <Link to="/home">
                <X aria-hidden />
              </Link>
            </Button>
            <div className="min-w-0 text-center">
              <p className="truncate text-label font-semibold tracking-wider text-workout-muted uppercase">
                {draft.focus}
              </p>
              <p
                role="timer"
                aria-label="Workout time"
                className="font-display text-title font-bold text-workout-text"
              >
                {clock(seconds)}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="size-11 shrink-0 rounded-xl bg-panel-workout text-workout-text hover:bg-workout-border hover:text-workout-text"
              aria-label="All exercises"
              onClick={() => setListOpen(true)}
            >
              <List aria-hidden />
            </Button>
          </div>
          <WorkoutProgress draft={draft} currentId={current?.item.id} />
          {current && (
            <div className="flex justify-between gap-3 text-label font-bold tracking-wider uppercase">
              <span style={{ color: sectionColor }}>
                {sectionTitle} · {sectionPosition} of{' '}
                {currentSectionMovements.length}
              </span>
              <span className="text-workout-muted">
                {completedCount}/{movements.length} done
              </span>
            </div>
          )}
        </div>
      </header>
      {/* A new exercise starts at the top. */}
      <div
        key={current?.item.id}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <div className="mx-auto max-w-lg space-y-4 px-5 pt-1 pb-5">
          {current ? (
            <section aria-label="Current exercise" className="space-y-3.5">
              <div
                role="img"
                aria-label={
                  'Movement demonstration pending for ' +
                  current.item.nameSnapshot
                }
                className={`relative grid place-items-center overflow-hidden rounded-[20px] border border-workout-border bg-[repeating-linear-gradient(45deg,var(--color-panel-workout)_0_14px,#1A1B17_14px_28px)] text-body text-workout-muted ${current.item.loggingMethod === 'DONE_ONLY' ? 'min-h-[18rem]' : 'min-h-[13rem]'}`}
              >
                <span className="flex flex-col items-center gap-2 text-center">
                  <RotateCcw className="size-8" aria-hidden />
                  <span className="font-semibold">Movement GIF</span>
                  <span className="text-label">
                    Quick form reminder · placeholder
                  </span>
                </span>
                {sectionPosition === 1 && (
                  <span
                    className="absolute top-3 left-3 rounded-full px-3 py-1 text-label font-bold uppercase text-workout"
                    style={{ backgroundColor: sectionColor }}
                  >
                    Starting {sectionTitle} · {currentSectionMovements.length}{' '}
                    {currentSection === 'MAIN' ? 'exercises' : 'moves'}
                  </span>
                )}
              </div>
              <Link
                to={`/plan/exercises/${current.item.sourcePlanItemId}?from=workout`}
                className="flex min-h-13 items-center justify-between gap-3 rounded-[14px] border border-workout-border-strong bg-panel-workout px-4 py-3 text-body text-workout-text focus-visible:outline-2 focus-visible:outline-workout-accent"
              >
                <span className="min-w-0">
                  <span className="block font-semibold">
                    How to do this exercise
                  </span>
                  <span className="block text-label text-workout-muted">
                    Full guide, video and common mistakes
                  </span>
                </span>
                <ChevronRight
                  className="size-6 shrink-0 text-workout-accent"
                  aria-hidden
                />
              </Link>
              <div>
                <h1 className="font-display text-title font-bold uppercase">
                  {current.item.nameSnapshot}
                </h1>
                <p className="mt-1 text-label text-workout-muted">
                  {current.item.loggingMethod === 'DONE_ONLY'
                    ? target(current.item.targetSnapshot) ||
                      'Complete this movement'
                    : 'Plan target ' +
                      (target(current.item.targetSnapshot) || 'not set')}
                </p>
              </div>
              {current.item.loggingMethod === 'DONE_ONLY' ? (
                <Button
                  variant={current.item.doneAt ? 'default' : 'outline'}
                  aria-pressed={Boolean(current.item.doneAt)}
                  disabled={saving}
                  onClick={() =>
                    void changeItem(() =>
                      toggleWorkoutItem(userId, draft.id, current.item.id),
                    )
                  }
                  className="min-h-15 w-full rounded-2xl border-[1.5px] text-body font-bold"
                  style={{
                    backgroundColor: current.item.doneAt
                      ? sectionColor
                      : 'transparent',
                    borderColor: sectionColor,
                    color: current.item.doneAt
                      ? 'var(--color-workout)'
                      : sectionColor,
                  }}
                >
                  <Check aria-hidden />
                  {current.item.doneAt ? 'Done' : 'Mark as done'}
                </Button>
              ) : (
                <SetLogger
                  exercise={current.item}
                  edits={edits}
                  errors={fieldErrors}
                  saving={saving}
                  onChange={(set, field, value) =>
                    changeSet(current.item, set, field, value)
                  }
                  onLog={(set) => void logSet(current.item, set)}
                  onDelete={(set) =>
                    void changeItem(() =>
                      removeWorkoutSet(
                        userId,
                        draft.id,
                        current.item.id,
                        set.id,
                      ),
                    )
                  }
                  onAdd={() =>
                    void changeItem(() =>
                      addWorkoutSet(userId, draft.id, current.item.id),
                    )
                  }
                />
              )}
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
          {loggingError && (
            <p role="alert" className="text-body text-red-300">
              {loggingError}
            </p>
          )}
          {current && (
            <p role="status" className="text-body text-workout-muted">
              {completedCount} of {movements.length} exercises done
            </p>
          )}
          <Button
            variant="ghost"
            aria-haspopup="dialog"
            className="min-h-12 w-full rounded-xl border border-workout-border bg-transparent text-body text-workout-text hover:bg-panel-workout hover:text-workout-text"
            onClick={() => openStart({ change: true })}
          >
            <ArrowLeftRight aria-hidden />
            Change workout
          </Button>
          <Button
            variant="ghost"
            className="min-h-12 w-full rounded-xl border border-workout-border bg-transparent text-body text-workout-muted hover:bg-panel-workout hover:text-workout-text"
            onClick={() => setConfirmDiscard(true)}
          >
            <Trash2 aria-hidden />
            Discard workout
          </Button>
        </div>
      </div>
      <div className="sticky bottom-0 z-10 border-t border-workout-border bg-workout px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-lg gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous"
            className="size-15 shrink-0 rounded-2xl border-workout-border-strong bg-transparent text-workout-text hover:bg-panel-workout hover:text-workout-text"
            disabled={selectedIndex === 0 || finishing}
            onClick={() => chooseExercise(selectedIndex - 1)}
          >
            <ChevronLeft className="size-6" aria-hidden />
          </Button>
          {nextMovement ? (
            <Button
              aria-label="Next"
              className={`min-h-15 min-w-0 flex-1 justify-between rounded-2xl px-4 text-left ${current && workoutExerciseDone(current.item) ? 'bg-workout-accent text-workout-on-accent hover:bg-workout-accent/90' : 'bg-workout-border text-workout-text hover:bg-workout-border-strong'}`}
              disabled={finishing}
              onClick={() => chooseExercise(selectedIndex + 1)}
            >
              <span className="min-w-0">
                <span className="block text-caption font-bold uppercase opacity-75">
                  {currentSection !== nextMovement.section.name
                    ? 'Next · ' + sectionInfo(nextMovement.section.name).title
                    : 'Next'}
                </span>
                <span className="block truncate text-body font-bold">
                  {nextMovement.item.nameSnapshot}
                </span>
              </span>
              <ChevronRight className="size-6 shrink-0" aria-hidden />
            </Button>
          ) : (
            <Button
              className="min-h-15 min-w-0 flex-1 rounded-2xl bg-workout-accent font-display text-title font-bold uppercase text-workout-on-accent hover:bg-workout-accent/90"
              disabled={finishing || saving}
              onClick={() =>
                completedCount < movements.length
                  ? setConfirmFinish(true)
                  : void finish()
              }
            >
              {finishing ? 'Saving…' : 'Finish workout'}
            </Button>
          )}
        </div>
      </div>
      <WorkoutList
        draft={draft}
        time={clock(seconds)}
        selectedIndex={selectedIndex}
        open={listOpen}
        onOpenChange={setListOpen}
        onChoose={chooseExercise}
      />
      <ConfirmSheet
        open={confirmDiscard}
        onOpenChange={(open) => {
          setConfirmDiscard(open);
          setDiscardError('');
        }}
        title="Discard this workout?"
        description="Your recorded activity in this unfinished workout will be removed from this phone."
        error={discardError}
        stay="Keep workout"
        leave="Discard"
        onLeave={() => void discard()}
      />
      <ConfirmSheet
        open={confirmFinish}
        onOpenChange={setConfirmFinish}
        title="You’ve still got exercises left"
        description={`${remaining} ${remaining === 1 ? 'exercise is' : 'exercises are'} unfinished. Finish anyway? We’ll save only what you logged.`}
        stay="Keep going"
        leave="Finish anyway"
        disabled={finishing}
        onLeave={() => void finish()}
      />
    </main>
  );
}
