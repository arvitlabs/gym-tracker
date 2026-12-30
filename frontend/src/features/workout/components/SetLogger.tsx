import { Check, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  maxSets,
  type WorkoutExerciseDraft,
  type WorkoutSetDraft,
} from '../data/workoutDraft';

export type SetInputs = { reps: string; weight: string };

export function setInputs(set: WorkoutSetDraft): SetInputs {
  return {
    reps: String(set.actualReps ?? set.targetReps ?? ''),
    weight: set.actualWeightKg ?? set.targetWeightKg ?? '',
  };
}

export default function SetLogger({
  exercise,
  edits,
  errors,
  saving,
  onChange,
  onLog,
  onDelete,
  onAdd,
}: {
  exercise: WorkoutExerciseDraft;
  /** Text typed but not yet valid, by set ID. */
  edits: Record<string, SetInputs>;
  /** Messages keyed by set ID and field. */
  errors: Record<string, string>;
  saving: boolean;
  onChange: (
    set: WorkoutSetDraft,
    field: keyof SetInputs,
    value: string,
  ) => void;
  onLog: (set: WorkoutSetDraft) => void;
  onDelete: (set: WorkoutSetDraft) => void;
  onAdd: () => void;
}) {
  const weighted = exercise.loggingMethod === 'REPS_WEIGHT';
  return (
    <div className="space-y-2" role="group" aria-label="Log sets">
      <div
        className={`grid items-center gap-1 px-1 text-label font-semibold text-workout-muted uppercase ${weighted ? 'grid-cols-[28px_minmax(0,1fr)_minmax(0,1fr)_44px_44px]' : 'grid-cols-[28px_minmax(0,1fr)_44px_44px]'}`}
      >
        <span className="text-center">Set</span>
        {weighted && <span>kg</span>}
        <span>Reps</span>
        <span className="text-center">Done</span>
        <span />
      </div>
      {exercise.sets.map((set) => {
        const input = edits[set.id] ?? setInputs(set);
        const repsError = errors[set.id + '-reps'];
        const weightError = errors[set.id + '-weight'];
        return (
          <div key={set.id} className="rounded-xl bg-panel-workout p-1">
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
                    weightError ? set.id + '-weight-error' : undefined
                  }
                  value={input.weight}
                  onChange={(event) =>
                    onChange(set, 'weight', event.target.value)
                  }
                  className="h-11 rounded-[10px] border-workout-border bg-workout px-3 font-display text-brand font-semibold tracking-normal"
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
                onChange={(event) => onChange(set, 'reps', event.target.value)}
                className="h-11 rounded-[10px] border-workout-border bg-workout px-3 font-display text-brand font-semibold tracking-normal"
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
                onClick={() => onLog(set)}
                className={`size-11 rounded-[10px] ${set.doneAt ? 'border-workout-accent bg-workout-accent text-workout-on-accent hover:bg-workout-accent/90' : 'border-workout-border-strong bg-transparent text-workout-muted hover:bg-workout-border hover:text-workout-text'}`}
              >
                <Check aria-hidden />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                disabled={saving}
                aria-label={`Delete set ${set.position}`}
                onClick={() => onDelete(set)}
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
        disabled={saving || exercise.sets.length >= maxSets}
        onClick={onAdd}
        className="min-h-11 w-full rounded-xl border-dashed border-workout-border-strong bg-transparent text-body text-workout-muted hover:bg-panel-workout hover:text-workout-text"
      >
        <Plus aria-hidden /> Add set
      </Button>
    </div>
  );
}
