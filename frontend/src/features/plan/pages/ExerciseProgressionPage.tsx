import { isOnline } from '@/lib/connection';
import { useOnlineStatus } from '@/hooks/useConnection';
import LinearProgress from '@mui/material/LinearProgress';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useOutletContext, useParams } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { setGroups } from '../data/week';
import { useExerciseProgression } from '../data/useExerciseProgression';
import { saveProgression } from '../data/exerciseProgression';
import ProgressionTarget from '../components/ProgressionTarget';

export default function ExerciseProgressionPage() {
  const { userId } = useOutletContext<{ userId: string }>();
  const { itemId = '' } = useParams();
  const online = useOnlineStatus();
  const { data, setData, error, setError, reload } = useExerciseProgression(
    userId,
    itemId,
  );
  const [open, setOpen] = useState<string | null>(null);
  const [problem, setProblem] = useState('');
  // Targets added since the last save can still be removed.
  const [added, setAdded] = useState<string[]>([]);
  const startOver = () => {
    setProblem('');
    setAdded([]);
    reload();
  };
  const [saving, setSaving] = useState(false);
  const [confirmDefault, setConfirmDefault] = useState(false);
  const currentIndex =
    data?.targets.findIndex((target) => target.id === data.currentTargetId) ??
    0;
  const currentTarget = data?.targets[currentIndex];
  const remaining = currentTarget
    ? currentTarget.sessionsToStay - currentTarget.sessions
    : 0;
  const supported =
    data && ['WEIGHT_REPS', 'REPS', 'REPS_PER_SIDE'].includes(data.targetType);
  return (
    <main className="mx-auto grid w-full max-w-lg gap-4 p-5 text-body">
      {!online && (
        <p
          role="status"
          className="rounded-xl border border-workout-border bg-panel-workout p-4"
        >
          Connect to the internet to edit progression or add targets. Your saved
          plan keeps its current exercise targets.
        </p>
      )}
      {error && !data && (
        <div role="alert" className="grid gap-3">
          <p>{error}</p>
          <Button className="min-h-12 text-body" onClick={startOver}>
            Try again
          </Button>
        </div>
      )}
      {!data && !error && online && (
        <p role="status">Loading exercise progression…</p>
      )}
      {data && (
        <>
          <div className="grid gap-1">
            <p className="text-caption font-semibold uppercase tracking-widest text-workout-accent">
              {data.targetType === 'WEIGHT_REPS' ? 'Weight and reps' : 'Reps'}
            </p>
            <h2 className="font-display text-title font-bold uppercase">
              {data.name}
            </h2>
          </div>
          {supported ? (
            <form
              className="grid gap-4"
              onSubmit={async (event) => {
                event.preventDefault();
                if (saving) return;
                setProblem('');
                if (!isOnline()) {
                  setError('Reconnect to save exercise progression.');
                  return;
                }
                const invalid = data.targets.find(
                  (target) =>
                    !Number.isInteger(target.sessionsToStay) ||
                    target.sessionsToStay < 1 ||
                    target.sessionsToStay > 1000 ||
                    target.sets.some(
                      (set) =>
                        !Number.isInteger(set.reps) ||
                        set.reps < 1 ||
                        set.reps > 1000 ||
                        (set.weightKg !== null &&
                          (!Number.isFinite(set.weightKg) ||
                            set.weightKg < 0 ||
                            set.weightKg > 99999.99)),
                    ),
                );
                if (invalid) {
                  setOpen(invalid.id);
                  setProblem(
                    'Check target ' +
                      (data.targets.indexOf(invalid) + 1) +
                      '. Enter positive whole numbers for reps and sessions, and a weight of zero or more.',
                  );
                  return;
                }
                setSaving(true);
                setError('');
                try {
                  await saveProgression(userId, itemId, data);
                  toast.success('Exercise progression saved.');
                  startOver();
                } catch (err) {
                  setError(
                    err instanceof Error
                      ? err.message
                      : 'Could not save progression. Reload to confirm the saved targets.',
                  );
                } finally {
                  setSaving(false);
                }
              }}
            >
              {currentTarget && (
                <section
                  aria-label="Current progression"
                  className="grid gap-3 rounded-2xl bg-panel-workout p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-caption font-semibold uppercase tracking-wide text-workout-muted">
                      Where you are
                    </h3>
                    <span className="text-caption text-workout-muted">
                      Target {currentIndex + 1} of {data.targets.length} ·{' '}
                      {currentTarget.sessions}/{currentTarget.sessionsToStay}{' '}
                      sessions
                    </span>
                  </div>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(
                      100,
                      (currentTarget.sessions / currentTarget.sessionsToStay) *
                        100,
                    )}
                    aria-label="Sessions at the current target"
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: 'var(--color-workout-border)',
                      '& .MuiLinearProgress-bar': {
                        borderRadius: 4,
                        backgroundColor: 'var(--color-workout-accent)',
                      },
                    }}
                  />
                  <p className="font-display text-brand font-bold tracking-normal">
                    {setGroups(
                      currentTarget.sets,
                      data.targetType === 'WEIGHT_REPS'
                        ? ' · weight not set'
                        : '',
                    ).join(' + ')}
                  </p>
                  <p className="text-body text-workout-muted">
                    {currentTarget.sessions >= currentTarget.sessionsToStay
                      ? 'Session goal reached. Choose the next target when you are ready.'
                      : remaining +
                        (remaining === 1 ? ' more session' : ' more sessions') +
                        ' here' +
                        (data.targets[currentIndex + 1]
                          ? ', then choose target ' + (currentIndex + 2)
                          : '')}
                  </p>
                </section>
              )}
              {data.targets.map((target, index) => (
                <ProgressionTarget
                  key={target.id}
                  target={target}
                  index={index}
                  current={target.id === data.currentTargetId}
                  open={(open ?? data.currentTargetId) === target.id}
                  onToggle={() =>
                    setOpen(
                      (open ?? data.currentTargetId) === target.id
                        ? ''
                        : target.id,
                    )
                  }
                  weighted={data.targetType === 'WEIGHT_REPS'}
                  disabled={saving || !online}
                  onChange={(changed) =>
                    setData({
                      ...data,
                      targets: data.targets.map((entry) =>
                        entry.id === target.id ? changed : entry,
                      ),
                    })
                  }
                  onRemove={
                    added.includes(target.id) &&
                    target.id !== data.currentTargetId
                      ? () => {
                          setData({
                            ...data,
                            targets: data.targets.filter(
                              (entry) => entry.id !== target.id,
                            ),
                          });
                          setOpen(null);
                        }
                      : undefined
                  }
                  onUse={() => {
                    setData({ ...data, currentTargetId: target.id });
                    toast.info('Target selected. Save progression to apply.');
                  }}
                  onNext={
                    target.id === data.currentTargetId &&
                    data.targets[index + 1]
                      ? () => {
                          const next = data.targets[index + 1];
                          setData({ ...data, currentTargetId: next.id });
                          setOpen(next.id);
                          toast.info(
                            'Next target selected. Save progression to apply.',
                          );
                        }
                      : undefined
                  }
                />
              ))}
              <Button
                type="button"
                variant="outline"
                className="min-h-12 rounded-xl border-dashed border-workout-accent bg-transparent text-body text-workout-accent"
                disabled={saving || !online || data.targets.length >= 30}
                onClick={() => {
                  const last = data.targets.at(-1)!;
                  const target = {
                    ...structuredClone(last),
                    id: crypto.randomUUID(),
                    sessions: 0,
                  };
                  setData({ ...data, targets: [...data.targets, target] });
                  setAdded([...added, target.id]);
                  setOpen(target.id);
                }}
              >
                <Plus aria-hidden /> Add next target
              </Button>
              <p className="text-workout-muted">
                New targets copy the last target. Adjust the sets, reps and
                weight before saving.
              </p>
              <Button
                type="button"
                variant="outline"
                disabled={saving || !online || data.targets.length >= 30}
                className="min-h-12 rounded-xl border-workout-border-strong bg-transparent text-body"
                onClick={() => setConfirmDefault(true)}
              >
                Restore default target
              </Button>
              <Dialog open={confirmDefault} onOpenChange={setConfirmDefault}>
                <DialogContent className="border-workout-border bg-panel-workout font-body text-workout-text">
                  <DialogTitle className="pr-8 text-body leading-tight font-semibold">
                    Restore default target?
                  </DialogTitle>
                  <DialogDescription className="text-body text-workout-muted">
                    Start a new target with recommended sets and reps and no
                    weight entered. Your previous targets and workout history
                    stay saved.
                  </DialogDescription>
                  <Button
                    type="button"
                    disabled={saving || !online}
                    className="min-h-12 bg-workout-accent text-body text-workout-on-accent"
                    onClick={() => {
                      if (!isOnline()) return;
                      const target = {
                        id: crypto.randomUUID(),
                        sessionsToStay: 4,
                        sessions: 0,
                        sets: Array.from(
                          { length: data.defaults.sets },
                          () => ({ reps: data.defaults.reps, weightKg: null }),
                        ),
                      };
                      setData({
                        ...data,
                        targets: [...data.targets, target],
                        currentTargetId: target.id,
                      });
                      setOpen(target.id);
                      setConfirmDefault(false);
                    }}
                  >
                    Restore default
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-12 bg-transparent text-body"
                    onClick={() => setConfirmDefault(false)}
                  >
                    Cancel
                  </Button>
                </DialogContent>
              </Dialog>
              <div className="sticky bottom-0 -mx-5 border-t border-workout-border bg-workout px-5 py-3">
                {(problem || error) && (
                  <div role="alert" className="mb-3 grid gap-2">
                    <p>{problem || error}</p>
                    {!problem && (
                      <Button
                        type="button"
                        variant="outline"
                        className="h-auto min-h-11 whitespace-normal bg-transparent text-body"
                        onClick={startOver}
                      >
                        Discard changes and reload
                      </Button>
                    )}
                  </div>
                )}
                <Button
                  type="submit"
                  disabled={saving || !online}
                  className="min-h-14 w-full rounded-2xl bg-workout-accent font-display text-title uppercase text-workout-on-accent"
                >
                  {saving ? 'Saving…' : 'Save progression'}
                </Button>
              </div>
            </form>
          ) : (
            <p>Weight and rep targets are available for rep-based exercises.</p>
          )}
        </>
      )}
    </main>
  );
}
