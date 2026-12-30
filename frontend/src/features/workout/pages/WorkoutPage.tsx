import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useOutletContext } from 'react-router';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  List,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Account } from '../../account/data/session';
import { target } from '../../plan/data/week';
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
import {
  maxReps,
  maxSets,
  workoutExerciseDone,
  type WorkoutDraft,
  type WorkoutExerciseDraft,
  type WorkoutSetDraft,
} from '../data/workoutDraft';

const labels: Record<string, string> = {
  WARMUP: 'Warm-up',
  MAIN: 'Main',
  COOLDOWN: 'Stretch',
};

const sectionColors: Record<string, string> = {
  WARMUP: '#5AC8FA',
  MAIN: '#FF7A3D',
  COOLDOWN: '#C3A6FF',
};

function clock(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return (
    String(minutes).padStart(2, '0') +
    ':' +
    String(seconds % 60).padStart(2, '0')
  );
}

type SetInputs = { reps: string; weight: string };

function setInputs(set: WorkoutSetDraft): SetInputs {
  return {
    reps: String(set.actualReps ?? set.targetReps ?? ''),
    weight: set.actualWeightKg ?? set.targetWeightKg ?? '',
  };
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

export default function WorkoutPage() {
  const { userId } = useOutletContext<Account>();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<WorkoutDraft | null | undefined>();
  const [seconds, setSeconds] = useState(0);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [listOpen, setListOpen] = useState(false);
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
        if (total - lastSaved.current >= 5000) save(total);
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
  const nextMovement = movements[selectedIndex + 1];
  const sectionColor = sectionColors[currentSection] ?? sectionColors.MAIN;

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-workout font-body text-workout-text">
      <header className="z-10 shrink-0 bg-workout px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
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
          <div
            className="flex gap-1.5"
            role="progressbar"
            aria-label="Workout progress"
            aria-valuemin={0}
            aria-valuemax={movements.length}
            aria-valuenow={completedCount}
          >
            {draft.sections.map((section) => {
              const group = movements.filter(
                (entry) => entry.section.id === section.id,
              );
              if (!group.length) return null;
              return (
                <div
                  key={section.id}
                  className="flex min-w-0 gap-0.5"
                  style={{ flex: group.length }}
                >
                  {group.map((entry) => (
                    <span
                      key={entry.item.id}
                      className="h-1.5 min-w-0 flex-1 rounded-full"
                      style={{
                        backgroundColor:
                          workoutExerciseDone(entry.item) ||
                          current?.item.id === entry.item.id
                            ? (sectionColors[section.name] ??
                              sectionColors.MAIN)
                            : '#2E2F2A',
                      }}
                    />
                  ))}
                </div>
              );
            })}
          </div>
          {current && (
            <div className="flex justify-between gap-3 text-label font-bold tracking-wider uppercase">
              <span style={{ color: sectionColor }}>
                {labels[currentSection] ?? currentSection} · {sectionPosition}{' '}
                of {currentSectionMovements.length}
              </span>
              <span className="text-workout-muted">
                {completedCount}/{movements.length} done
              </span>
            </div>
          )}
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto max-w-lg space-y-4 px-5 pt-1 pb-5">
          {current ? (
            <section aria-label="Current exercise" className="space-y-3.5">
              <div
                role="img"
                aria-label={
                  'Movement demonstration pending for ' +
                  current.item.nameSnapshot
                }
                className={`relative grid place-items-center overflow-hidden rounded-[20px] border border-workout-border bg-[repeating-linear-gradient(45deg,#1E1F1B_0_14px,#1A1B17_14px_28px)] text-body text-workout-muted ${current.item.loggingMethod === 'DONE_ONLY' ? 'min-h-[18rem]' : 'min-h-[13rem]'}`}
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
                    Starting {labels[currentSection] ?? currentSection} ·{' '}
                    {currentSectionMovements.length}{' '}
                    {currentSection === 'MAIN' ? 'exercises' : 'moves'}
                  </span>
                )}
              </div>
              <Link
                to={`/plan/exercises/${current.item.sourcePlanItemId}?from=workout`}
                className="flex min-h-13 items-center justify-between gap-3 rounded-[14px] border border-[#3A3B35] bg-panel-workout px-4 py-3 text-body text-workout-text focus-visible:outline-2 focus-visible:outline-workout-accent"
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
                  className="min-h-15 w-full border text-body font-bold"
                  style={{
                    backgroundColor: current.item.doneAt
                      ? sectionColor
                      : 'transparent',
                    borderColor: sectionColor,
                    color: current.item.doneAt ? '#131411' : sectionColor,
                  }}
                >
                  <Check aria-hidden />
                  {current.item.doneAt ? 'Done' : 'Mark as done'}
                </Button>
              ) : (
                <div className="space-y-2" aria-label="Log sets">
                  <div
                    className={`grid items-center gap-1 px-1 text-label font-semibold text-workout-muted uppercase ${current.item.loggingMethod === 'REPS_WEIGHT' ? 'grid-cols-[28px_minmax(0,1fr)_minmax(0,1fr)_44px_44px]' : 'grid-cols-[28px_minmax(0,1fr)_44px_44px]'}`}
                  >
                    <span className="text-center">Set</span>
                    {current.item.loggingMethod === 'REPS_WEIGHT' && (
                      <span>kg</span>
                    )}
                    <span>Reps</span>
                    <span className="text-center">Done</span>
                    <span />
                  </div>
                  {current.item.sets.map((set) => {
                    const input = edits[set.id] ?? setInputs(set);
                    const repsError = fieldErrors[set.id + '-reps'];
                    const weightError = fieldErrors[set.id + '-weight'];
                    const weighted =
                      current.item.loggingMethod === 'REPS_WEIGHT';
                    return (
                      <div
                        key={set.id}
                        className="rounded-xl bg-panel-workout p-1"
                      >
                        <div
                          className={`grid items-center gap-1 ${weighted ? 'grid-cols-[28px_minmax(0,1fr)_minmax(0,1fr)_44px_44px]' : 'grid-cols-[28px_minmax(0,1fr)_44px_44px]'}`}
                        >
                          <span className="text-center font-display text-body font-bold">
                            {set.position}
                          </span>
                          {weighted && (
                            <Input
                              type="number"
                              inputMode="decimal"
                              step="0.01"
                              min="0"
                              aria-label={`Set ${set.position} weight in kg`}
                              aria-invalid={Boolean(weightError)}
                              aria-describedby={
                                weightError
                                  ? set.id + '-weight-error'
                                  : undefined
                              }
                              value={input.weight}
                              onChange={(event) =>
                                changeSet(
                                  current.item,
                                  set,
                                  'weight',
                                  event.target.value,
                                )
                              }
                              className="h-11 bg-workout px-2 text-body md:text-body"
                            />
                          )}
                          <Input
                            type="number"
                            inputMode="numeric"
                            step="1"
                            min="1"
                            aria-label={`Set ${set.position} reps`}
                            aria-invalid={Boolean(repsError)}
                            aria-describedby={
                              repsError ? set.id + '-reps-error' : undefined
                            }
                            value={input.reps}
                            onChange={(event) =>
                              changeSet(
                                current.item,
                                set,
                                'reps',
                                event.target.value,
                              )
                            }
                            className="h-11 bg-workout px-2 text-body md:text-body"
                          />
                          <Button
                            size="icon"
                            variant={set.doneAt ? 'default' : 'outline'}
                            disabled={saving}
                            aria-label={
                              set.doneAt
                                ? `Unlog set ${set.position}`
                                : `Log set ${set.position}`
                            }
                            aria-pressed={Boolean(set.doneAt)}
                            onClick={() => void logSet(current.item, set)}
                            className={`size-11 rounded-[10px] ${set.doneAt ? 'border-workout-accent bg-workout-accent text-[#1A0E06] hover:bg-workout-accent/90' : 'border-[#3A3B35] bg-transparent text-workout-muted hover:bg-workout-border hover:text-workout-text'}`}
                          >
                            <Check aria-hidden />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            disabled={saving}
                            aria-label={`Delete set ${set.position}`}
                            onClick={() =>
                              void changeItem(() =>
                                removeWorkoutSet(
                                  userId,
                                  draft.id,
                                  current.item.id,
                                  set.id,
                                ),
                              )
                            }
                            className="size-11 text-workout-muted"
                          >
                            <Trash2 aria-hidden />
                          </Button>
                        </div>
                        {weightError && (
                          <p
                            id={set.id + '-weight-error'}
                            className="mt-1 text-body text-red-300"
                          >
                            {weightError}
                          </p>
                        )}
                        {repsError && (
                          <p
                            id={set.id + '-reps-error'}
                            className="mt-1 text-body text-red-300"
                          >
                            {repsError}
                          </p>
                        )}
                      </div>
                    );
                  })}
                  <Button
                    variant="outline"
                    disabled={saving || current.item.sets.length >= maxSets}
                    onClick={() =>
                      void changeItem(() =>
                        addWorkoutSet(userId, draft.id, current.item.id),
                      )
                    }
                    className="min-h-11 w-full rounded-xl border-dashed border-[#3A3B35] bg-transparent text-body text-workout-muted hover:bg-panel-workout hover:text-workout-text"
                  >
                    <Plus aria-hidden /> Add set
                  </Button>
                </div>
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
            className="size-15 shrink-0 rounded-2xl border-[#3A3B35] bg-transparent text-workout-text hover:bg-panel-workout hover:text-workout-text"
            disabled={selectedIndex === 0 || finishing}
            onClick={() => chooseExercise(selectedIndex - 1)}
          >
            <ChevronLeft className="size-6" aria-hidden />
          </Button>
          {nextMovement ? (
            <Button
              aria-label="Next"
              className={`min-h-15 min-w-0 flex-1 justify-between rounded-2xl px-4 text-left ${current && workoutExerciseDone(current.item) ? 'bg-workout-accent text-[#1A0E06] hover:bg-workout-accent/90' : 'bg-workout-border text-workout-text hover:bg-[#3A3B35]'}`}
              disabled={finishing}
              onClick={() => chooseExercise(selectedIndex + 1)}
            >
              <span className="min-w-0">
                <span className="block text-caption font-bold uppercase opacity-75">
                  {currentSection !== nextMovement.section.name
                    ? 'Next · ' +
                      (labels[nextMovement.section.name] ??
                        nextMovement.section.name)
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
              className="min-h-15 min-w-0 flex-1 rounded-2xl bg-workout-accent font-display text-title font-bold uppercase text-[#1A0E06] hover:bg-workout-accent/90"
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
      <Dialog open={listOpen} onOpenChange={setListOpen}>
        <DialogContent
          showCloseButton={false}
          overlayClassName="bg-black/65 backdrop-blur-none"
          className="top-auto bottom-0 flex max-h-[85dvh] w-full max-w-lg -translate-y-0 flex-col gap-3 overflow-hidden rounded-t-3xl rounded-b-none border border-[#3A3B35] bg-panel-workout px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-workout-text ring-0 sm:max-w-lg"
        >
          <DialogHeader className="flex-row items-center justify-between">
            <DialogTitle className="font-display text-title font-bold uppercase">
              Today’s workout
            </DialogTitle>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Close"
              onClick={() => setListOpen(false)}
              className="size-11 rounded-xl bg-workout text-workout-text hover:bg-workout-border hover:text-workout-text"
            >
              <X aria-hidden />
            </Button>
          </DialogHeader>
          <DialogDescription className="sr-only">
            Choose an exercise from this workout.
          </DialogDescription>
          <div className="min-h-0 space-y-4 overflow-y-auto">
            {draft.sections.map((section) => {
              const group = movements.filter(
                (entry) => entry.section.id === section.id,
              );
              if (!group.length) return null;
              const color = sectionColors[section.name] ?? sectionColors.MAIN;
              const done = group.filter((entry) =>
                workoutExerciseDone(entry.item),
              ).length;
              return (
                <section key={section.id}>
                  <div className="mb-1.5 flex justify-between gap-3 text-label font-bold tracking-wider uppercase">
                    <h2 style={{ color }}>
                      {labels[section.name] ?? section.name}
                    </h2>
                    <span className="text-workout-muted">
                      {done}/{group.length}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {group.map((entry) => {
                      const item = entry.item;
                      const index = movements.findIndex(
                        (movement) => movement.item.id === item.id,
                      );
                      const isDone = workoutExerciseDone(item);
                      const here = index === selectedIndex;
                      const meta =
                        item.loggingMethod === 'DONE_ONLY'
                          ? target(item.targetSnapshot)
                          : `${item.sets.filter((set) => set.doneAt).length}/${item.sets.length} sets`;
                      return (
                        <Button
                          key={item.id}
                          variant="ghost"
                          aria-label={`${item.nameSnapshot}, ${isDone ? 'done' : 'not done'}, ${meta}`}
                          aria-current={here ? 'true' : undefined}
                          onClick={() => {
                            chooseExercise(index);
                            setListOpen(false);
                          }}
                          className={`h-auto min-h-12 w-full justify-start gap-3 rounded-xl px-2.5 py-2 text-left text-body whitespace-normal hover:bg-workout-border hover:text-workout-text ${here ? 'bg-[#26271F] font-bold text-workout-text' : isDone ? 'text-workout-muted' : 'text-workout-text'}`}
                        >
                          <span
                            className="grid size-6 shrink-0 place-items-center rounded-full border-2"
                            style={{
                              borderColor: isDone || here ? color : '#3A3B35',
                              backgroundColor: isDone ? color : 'transparent',
                            }}
                          >
                            {isDone && (
                              <Check
                                className="size-3 text-workout"
                                aria-hidden
                              />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            {item.nameSnapshot}
                          </span>
                          <span className="max-w-24 shrink-0 text-right text-label font-normal text-workout-muted">
                            {meta}
                          </span>
                        </Button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <DialogContent
          showCloseButton={false}
          overlayClassName="bg-black/65 backdrop-blur-none"
          className="top-auto bottom-0 max-w-lg -translate-y-0 gap-4 rounded-t-3xl rounded-b-none border border-[#3A3B35] bg-panel-workout px-5 pt-5 pb-[max(2rem,env(safe-area-inset-bottom))] text-workout-text ring-0 sm:max-w-lg"
        >
          <DialogHeader className="gap-3">
            <span
              aria-hidden
              className="mx-auto h-1 w-10 rounded-full bg-[#3A3B35]"
            />
            <DialogTitle className="font-display text-title font-bold uppercase">
              Discard this workout?
            </DialogTitle>
            <DialogDescription className="text-body text-[#C9C7BE]">
              Your recorded activity in this unfinished workout will be removed
              from this phone.
            </DialogDescription>
          </DialogHeader>
          {discardError && (
            <p role="alert" className="text-body text-red-300">
              {discardError}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button
              className="min-h-14 rounded-[14px] bg-workout-accent text-body font-bold text-[#1A0E06] hover:bg-workout-accent/90"
              onClick={() => setConfirmDiscard(false)}
            >
              Keep workout
            </Button>
            <Button
              variant="outline"
              className="min-h-14 rounded-[14px] border-[#3A3B35] bg-transparent text-body font-semibold text-workout-text hover:bg-workout-border hover:text-workout-text"
              onClick={async () => {
                try {
                  await discardWorkout(userId, draft.id);
                  navigate('/home', { replace: true });
                } catch {
                  setDiscardError('Could not discard this workout. Try again.');
                }
              }}
            >
              Discard
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={confirmFinish} onOpenChange={setConfirmFinish}>
        <DialogContent
          showCloseButton={false}
          overlayClassName="bg-black/65 backdrop-blur-none"
          className="top-auto bottom-0 max-w-lg -translate-y-0 gap-4 rounded-t-3xl rounded-b-none border border-[#3A3B35] bg-panel-workout px-5 pt-5 pb-[max(2rem,env(safe-area-inset-bottom))] text-workout-text ring-0 sm:max-w-lg"
        >
          <DialogHeader className="gap-3">
            <span
              aria-hidden
              className="mx-auto h-1 w-10 rounded-full bg-[#3A3B35]"
            />
            <DialogTitle className="font-display text-title font-bold uppercase">
              You’ve still got exercises left
            </DialogTitle>
            <DialogDescription className="text-body text-[#C9C7BE]">
              {movements.length - completedCount}{' '}
              {movements.length - completedCount === 1
                ? 'exercise is'
                : 'exercises are'}{' '}
              unfinished. Finish anyway? We’ll save only what you logged.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2">
            <Button
              className="min-h-14 rounded-[14px] bg-workout-accent text-body font-bold text-[#1A0E06] hover:bg-workout-accent/90"
              onClick={() => setConfirmFinish(false)}
            >
              Keep going
            </Button>
            <Button
              variant="outline"
              className="min-h-14 rounded-[14px] border-[#3A3B35] bg-transparent text-body font-semibold text-workout-text hover:bg-workout-border hover:text-workout-text"
              disabled={finishing}
              onClick={() => void finish()}
            >
              Finish anyway
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
