import { ArrowUp, ChevronDown, Minus, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { setGroups } from '../data/week';
import type { ExerciseTarget } from '../data/exerciseProgression';

export default function ProgressionTarget({
  target,
  index,
  current,
  open,
  onToggle,
  onChange,
  onUse,
  onNext,
  onRemove,
  disabled,
  weighted,
}: {
  target: ExerciseTarget;
  index: number;
  current: boolean;
  open: boolean;
  onToggle: () => void;
  onChange: (target: ExerciseTarget) => void;
  onUse: () => void;
  onNext?: () => void;
  onRemove?: () => void;
  disabled: boolean;
  weighted: boolean;
}) {
  const columns = weighted
    ? 'grid-cols-[24px_minmax(0,1fr)_minmax(0,1fr)_44px]'
    : 'grid-cols-[24px_minmax(0,1fr)_44px]';
  return (
    <div className="flex items-stretch gap-2">
      <div
        aria-hidden
        className="relative flex w-6 shrink-0 justify-center pt-4"
      >
        <span className="absolute top-10 bottom-0 w-px bg-workout-border" />
        <span
          className={
            'relative grid size-6 place-items-center rounded-full border text-caption font-semibold ' +
            (current
              ? 'border-workout-accent bg-workout-accent text-workout'
              : 'border-workout-border bg-workout text-workout-muted')
          }
        >
          {index + 1}
        </span>
      </div>
      <section
        className={
          'min-w-0 flex-1 rounded-2xl border bg-panel-workout p-3 ' +
          (current ? 'border-workout-accent' : 'border-workout-border')
        }
      >
        <Button
          type="button"
          variant="ghost"
          aria-expanded={open}
          onClick={onToggle}
          className="h-auto min-h-12 w-full justify-between gap-2 whitespace-normal px-0 text-left text-workout-text hover:bg-transparent hover:text-workout-text aria-expanded:bg-transparent aria-expanded:text-workout-text"
        >
          <span className="grid min-w-0 gap-1.5">
            <span className="flex flex-wrap items-center gap-2 text-body font-semibold">
              Target {index + 1}
              {current && (
                <span className="rounded-full bg-workout-accent px-2 py-0.5 text-caption font-bold uppercase text-workout-on-accent">
                  Now
                </span>
              )}
            </span>
            <span className="text-body font-normal text-workout-muted">
              {target.sessions} of {target.sessionsToStay} sessions
            </span>
          </span>
          <ChevronDown
            aria-hidden
            className={
              'size-5 shrink-0 text-workout-muted ' + (open ? 'rotate-180' : '')
            }
          />
        </Button>
        {!open && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {setGroups(target.sets, weighted ? ' · weight not set' : '').map(
              (label, i) => (
                <span
                  key={i}
                  className="rounded-lg border border-workout-border px-2 py-1 text-label text-workout-text"
                >
                  {label}
                </span>
              ),
            )}
          </div>
        )}
        {open && (
          <div className="mt-3 grid gap-3">
            {current && target.sessionsToStay <= 20 && (
              <div aria-hidden className="flex flex-wrap gap-1.5">
                {Array.from({ length: target.sessionsToStay }, (_, i) => (
                  <span
                    key={i}
                    className={
                      'h-6 min-w-6 flex-1 rounded-md border ' +
                      (i < target.sessions
                        ? 'border-workout-good bg-workout-good'
                        : i === target.sessions
                          ? 'border-workout-accent'
                          : 'border-workout-border-strong')
                    }
                  />
                ))}
              </div>
            )}
            <div
              aria-hidden
              className={
                'grid items-center gap-1.5 text-caption font-semibold uppercase tracking-wider text-workout-muted ' +
                columns
              }
            >
              <span>Set</span>
              <span>Reps</span>
              {weighted && <span>kg</span>}
              <span />
            </div>
            {target.sets.map((set, setIndex) => (
              <div
                key={setIndex}
                className={'grid items-center gap-1.5 ' + columns}
              >
                <span
                  aria-hidden
                  className="text-center font-display text-body font-semibold"
                >
                  {setIndex + 1}
                </span>
                <Input
                  type="number"
                  inputMode="numeric"
                  aria-label={'Set ' + (setIndex + 1) + ' reps'}
                  min={1}
                  max={1000}
                  required
                  disabled={disabled}
                  className="min-h-12 min-w-0 rounded-xl border-workout-border bg-workout px-3 font-display text-brand font-semibold tracking-normal placeholder:font-body placeholder:text-body placeholder:font-normal"
                  value={set.reps || ''}
                  onChange={(event) =>
                    onChange({
                      ...target,
                      sets: target.sets.map((entry, i) =>
                        i === setIndex
                          ? { ...entry, reps: Number(event.target.value) }
                          : entry,
                      ),
                    })
                  }
                />
                {weighted && (
                  <Input
                    type="number"
                    aria-label={'Set ' + (setIndex + 1) + ' weight in kg'}
                    inputMode="decimal"
                    min={0}
                    max={99999.99}
                    step="0.01"
                    placeholder="–"
                    disabled={disabled}
                    className="min-h-12 min-w-0 rounded-xl border-workout-border bg-workout px-3 font-display text-brand font-semibold tracking-normal placeholder:font-body placeholder:text-body placeholder:font-normal"
                    value={set.weightKg ?? ''}
                    onChange={(event) =>
                      onChange({
                        ...target,
                        sets: target.sets.map((entry, i) =>
                          i === setIndex
                            ? {
                                ...entry,
                                weightKg:
                                  event.target.value === ''
                                    ? null
                                    : Number(event.target.value),
                              }
                            : entry,
                        ),
                      })
                    }
                  />
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-11 text-workout-muted"
                  aria-label={'Remove set ' + (setIndex + 1)}
                  disabled={disabled || target.sets.length === 1}
                  onClick={() =>
                    onChange({
                      ...target,
                      sets: target.sets.filter((_, i) => i !== setIndex),
                    })
                  }
                >
                  <Trash2 aria-hidden className="size-4" />
                </Button>
              </div>
            ))}
            <p className="text-caption text-workout-muted">
              {weighted
                ? 'Weight and reps for every set. Leave weight empty until entered.'
                : 'Reps for every set.'}
            </p>
            <Button
              type="button"
              variant="outline"
              className="min-h-11 rounded-xl border-dashed border-workout-border-strong bg-transparent text-body"
              disabled={disabled || target.sets.length >= 30}
              onClick={() =>
                onChange({
                  ...target,
                  sets: [...target.sets, { ...target.sets.at(-1)! }],
                })
              }
            >
              <Plus aria-hidden />
              Add set
            </Button>
            <div
              role="group"
              aria-label="Sessions at this target"
              className="flex flex-wrap items-center justify-between gap-1"
            >
              <span className="text-label font-normal text-workout-soft">
                Stay at this target for
              </span>
              <span className="flex items-center rounded-xl bg-workout">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-11"
                  aria-label="Fewer sessions"
                  disabled={disabled || target.sessionsToStay <= 1}
                  onClick={() =>
                    onChange({
                      ...target,
                      sessionsToStay: target.sessionsToStay - 1,
                    })
                  }
                >
                  <Minus aria-hidden />
                </Button>
                <span
                  aria-live="polite"
                  className="min-w-18 text-center text-body font-semibold"
                >
                  {target.sessionsToStay}{' '}
                  {target.sessionsToStay === 1 ? 'session' : 'sessions'}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-11"
                  aria-label="More sessions"
                  disabled={disabled || target.sessionsToStay >= 1000}
                  onClick={() =>
                    onChange({
                      ...target,
                      sessionsToStay: target.sessionsToStay + 1,
                    })
                  }
                >
                  <Plus aria-hidden />
                </Button>
              </span>
            </div>
            {current && onNext && (
              <Button
                type="button"
                disabled={disabled}
                variant="outline"
                className="min-h-12 rounded-xl border-workout-accent bg-transparent text-body text-workout-accent"
                onClick={onNext}
              >
                <ArrowUp aria-hidden /> Use next target
              </Button>
            )}
            {!current && (
              <Button
                type="button"
                variant="outline"
                disabled={disabled}
                className="min-h-12 rounded-xl border-workout-accent bg-transparent text-body text-workout-accent"
                onClick={onUse}
              >
                Use target {index + 1}
              </Button>
            )}
            {onRemove && (
              <Button
                type="button"
                variant="ghost"
                disabled={disabled}
                className="min-h-11 text-body text-workout-muted"
                onClick={onRemove}
              >
                Remove this target
              </Button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
