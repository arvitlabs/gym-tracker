import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ExerciseTarget } from '../data/exerciseProgression';

export default function ProgressionTarget({
  target,
  index,
  current,
  open,
  onToggle,
  onChange,
  onUse,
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
  disabled: boolean;
  weighted: boolean;
}) {
  return (
    <section
      className={
        'rounded-2xl border bg-panel-workout p-3 ' +
        (current ? 'border-workout-accent' : 'border-workout-border')
      }
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex min-h-12 w-full items-center justify-between gap-2 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-workout-accent"
      >
        <span className="grid gap-1">
          <span className="text-body font-semibold">
            Target {index + 1}
            {current && ' · Current'}
          </span>
          <span className="text-body text-workout-muted">
            {target.sets.length} {target.sets.length === 1 ? 'set' : 'sets'} ·{' '}
            {target.sessions} of {target.sessionsToStay} sessions
          </span>
        </span>
        <ChevronDown
          aria-hidden
          className={'shrink-0 ' + (open ? 'rotate-180' : '')}
        />
      </button>
      {open && (
        <div className="mt-3 grid gap-3">
          {target.sets.map((set, setIndex) => (
            <div
              key={setIndex}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_44px] items-end gap-2"
            >
              <label className="grid min-w-0 gap-1 text-body">
                Set {setIndex + 1} reps
                <Input
                  type="number"
                  min={1}
                  max={1000}
                  required
                  disabled={disabled}
                  className="min-h-12 text-body"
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
              </label>
              {weighted ? (
                <label className="grid min-w-0 gap-1 text-body">
                  Weight (kg)
                  <Input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={99999.99}
                    step="0.01"
                    placeholder="Not set"
                    disabled={disabled}
                    className="min-h-12 text-body"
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
                </label>
              ) : (
                <span />
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11"
                aria-label={'Remove set ' + (setIndex + 1)}
                disabled={disabled || target.sets.length === 1}
                onClick={() =>
                  onChange({
                    ...target,
                    sets: target.sets.filter((_, i) => i !== setIndex),
                  })
                }
              >
                <Trash2 aria-hidden />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            className="min-h-11 bg-transparent text-body"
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
          <label className="grid gap-1 text-body">
            Sessions at this target
            <Input
              type="number"
              min={1}
              max={1000}
              required
              disabled={disabled}
              className="min-h-12 text-body"
              value={target.sessionsToStay || ''}
              onChange={(event) =>
                onChange({
                  ...target,
                  sessionsToStay: Number(event.target.value),
                })
              }
            />
          </label>
          {!current && (
            <Button
              type="button"
              variant="outline"
              disabled={disabled}
              className="min-h-12 bg-transparent text-body"
              onClick={onUse}
            >
              Use target {index + 1}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
