import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useState } from 'react';
import { useOutletContext } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useExerciseProgression } from '../data/useExerciseProgression';
import { advanceExercise } from '../data/exerciseProgression';

export default function ExerciseStages({
  itemId,
  onChanged,
}: {
  itemId: string;
  onChanged: () => void;
}) {
  const { userId } = useOutletContext<{ userId: string }>();
  const { data, error, setError, reload } = useExerciseProgression(
    userId,
    itemId,
  );
  const online = useOnlineStatus();
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const track = data?.track;
  const next = track?.stages.find(
    (stage) => stage.position === track.position + 1,
  );
  return (
    <section className="grid gap-3">
      <h3 className="text-body font-semibold">Exercise stages</h3>
      {error && (
        <div role="alert">
          <p>{error}</p>
          <Button type="button" onClick={reload}>
            Retry
          </Button>
        </div>
      )}
      {!online && (
        <p role="status">Connect to review or change exercise stages.</p>
      )}
      {!data && !error && online && (
        <p role="status">Loading exercise stages…</p>
      )}
      {data && !track && (
        <p>No exercise stages are configured for this exercise.</p>
      )}
      {track && (
        <>
          <p className="text-body text-workout-muted">{track.muscle}</p>
          <ol className="grid gap-2">
            {track.stages.map((stage) => (
              <li
                key={stage.position}
                className={
                  'rounded-xl border p-3 ' +
                  (stage.position === track.position
                    ? 'border-workout-accent'
                    : 'border-workout-border')
                }
              >
                <p className="text-body font-semibold">
                  Stage {stage.position} · {stage.name}
                </p>
                <p className="text-body text-workout-muted">
                  {stage.position === track.position
                    ? 'Current exercise stage'
                    : stage.position < track.position
                      ? 'Previous stage'
                      : 'Upcoming stage'}
                </p>
              </li>
            ))}
          </ol>
          {next ? (
            <Button
              type="button"
              className="h-auto min-h-12 whitespace-normal border border-workout-accent bg-transparent text-body text-workout-accent"
              disabled={saving || !online}
              onClick={() => setConfirm(true)}
            >
              Review next exercise stage · {next.name}
            </Button>
          ) : (
            <p className="text-body">
              You are at the last configured exercise stage.
            </p>
          )}
        </>
      )}
      <Dialog
        open={confirm}
        onOpenChange={(value) => {
          if (!saving) setConfirm(value);
        }}
      >
        <DialogContent className="max-h-[85dvh] overflow-auto border-workout-border bg-panel-workout font-body text-workout-text">
          <DialogTitle>Move to the next exercise stage?</DialogTitle>
          <DialogDescription className="text-body text-workout-muted">
            {data?.name} → {next?.name}. Your previous exercise progression and
            workout history stay saved.
          </DialogDescription>
          <Button
            type="button"
            disabled={saving || !online}
            className="h-auto min-h-12 whitespace-normal bg-workout-accent text-body text-[#1A0E06]"
            onClick={async () => {
              if (!track || !next || saving) return;
              if (!navigator.onLine) {
                setError('Reconnect to change exercise stages.');
                setConfirm(false);
                return;
              }
              setSaving(true);
              try {
                await advanceExercise(userId, itemId, track.id, track.position);
                toast.success('Exercise stage updated.');
                setConfirm(false);
                onChanged();
              } catch (err) {
                setError(
                  err instanceof Error
                    ? err.message
                    : 'Could not confirm the exercise stage. Reload and review.',
                );
                setConfirm(false);
              } finally {
                setSaving(false);
              }
            }}
          >
            {saving ? 'Updating…' : 'Use ' + next?.name}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={saving || !online}
            className="min-h-12 bg-transparent text-body"
            onClick={() => setConfirm(false)}
          >
            Keep current exercise
          </Button>
        </DialogContent>
      </Dialog>
    </section>
  );
}
