import { useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useExerciseProgression } from '../data/useExerciseProgression';
import { saveProgression } from '../data/exerciseProgression';
import ProgressionTarget from '../components/ProgressionTarget';

export default function ExerciseProgressionPage() {
  const { userId } = useOutletContext<{ userId: string }>();
  const { itemId = '' } = useParams();
  const { data, setData, error, setError, reload } = useExerciseProgression(
    userId,
    itemId,
  );
  const [open, setOpen] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDefault, setConfirmDefault] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const supported =
    data && ['WEIGHT_REPS', 'REPS', 'REPS_PER_SIDE'].includes(data.targetType);
  return (
    <main className="mx-auto grid w-full max-w-lg gap-4 p-5 text-body">
      {error && (
        <div role="alert" className="grid gap-3">
          <p>{error}</p>
          <Button className="min-h-12" onClick={reload}>
            Reload saved progression
          </Button>
        </div>
      )}
      {!data && !error && <p role="status">Loading exercise progression…</p>}
      {data && (
        <>
          <div>
            <p className="text-workout-accent">
              {data.targetType === 'WEIGHT_REPS' ? 'Weight and reps' : 'Reps'}
            </p>
            <h2 className="font-display text-title font-bold">{data.name}</h2>
          </div>
          {supported ? (
            <form
              className="grid gap-4"
              onSubmit={async (event) => {
                event.preventDefault();
                if (saving) return;
                if (!navigator.onLine) {
                  setOnline(false);
                  setError('Reconnect to save exercise progression.');
                  return;
                }
                setSaving(true);
                setError('');
                try {
                  await saveProgression(userId, itemId, data);
                  toast.success('Exercise progression saved.');
                  reload();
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
              <p className="rounded-xl bg-panel-workout p-3">
                Current target ·{' '}
                {data.targets.findIndex(
                  (target) => target.id === data.currentTargetId,
                ) + 1}{' '}
                of {data.targets.length}
              </p>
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
                  disabled={saving}
                  onChange={(changed) =>
                    setData({
                      ...data,
                      targets: data.targets.map((entry) =>
                        entry.id === target.id ? changed : entry,
                      ),
                    })
                  }
                  onUse={() => setData({ ...data, currentTargetId: target.id })}
                />
              ))}
              <Button
                type="button"
                variant="outline"
                className="min-h-12 border-dashed border-workout-accent bg-transparent text-body text-workout-accent"
                disabled={saving || data.targets.length >= 30}
                onClick={() => {
                  const last = data.targets.at(-1)!;
                  const target = {
                    ...structuredClone(last),
                    id: crypto.randomUUID(),
                    sessions: 0,
                  };
                  setData({ ...data, targets: [...data.targets, target] });
                  setOpen(target.id);
                }}
              >
                Add next target
              </Button>
              <p className="text-workout-muted">
                New targets copy the last target. Adjust the sets, reps and
                weight before saving.
              </p>
              <Button
                type="button"
                variant="outline"
                disabled={saving || data.targets.length >= 30}
                className="min-h-12 bg-transparent text-body"
                onClick={() => setConfirmDefault(true)}
              >
                Restore default target
              </Button>
              <Dialog open={confirmDefault} onOpenChange={setConfirmDefault}>
                <DialogContent className="border-workout-border bg-panel-workout font-body text-workout-text">
                  <DialogTitle>Restore default target?</DialogTitle>
                  <DialogDescription className="text-body text-workout-muted">
                    Start a new target with recommended sets and reps and no
                    weight entered. Your previous targets and workout history
                    stay saved.
                  </DialogDescription>
                  <Button
                    type="button"
                    className="min-h-12"
                    onClick={() => {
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
                    className="min-h-12 bg-transparent"
                    onClick={() => setConfirmDefault(false)}
                  >
                    Cancel
                  </Button>
                </DialogContent>
              </Dialog>
              <Button
                type="submit"
                disabled={saving}
                className="min-h-12 bg-workout-accent text-body text-[#1A0E06]"
              >
                {saving ? 'Saving…' : 'Save progression'}
              </Button>
              {!online && (
                <p role="status">Internet is required to save changes.</p>
              )}
            </form>
          ) : (
            <p>Weight and rep targets are available for rep-based exercises.</p>
          )}
          <Link
            to="/plan"
            className="grid min-h-11 place-items-center underline"
          >
            Back to plan
          </Link>
        </>
      )}
    </main>
  );
}
