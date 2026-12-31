import { isOnline } from '@/lib/connection';
import { useOnlineStatus } from '@/hooks/useConnection';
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
import { target } from '../data/week';
import { advanceExercise } from '../data/exerciseProgression';

export default function ExerciseStages({
  itemId,
  effect,
  onChanged,
}: {
  itemId: string;
  /** What the change does to a running workout. */
  effect?: string;
  /** Resolves to a message for the user. */
  onChanged: () => Promise<string>;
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
      <h3 className="text-caption font-semibold uppercase tracking-widest text-workout-muted">
        Exercise stages
      </h3>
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
          <p className="text-body text-workout-soft">
            {track.muscle} · Move to the next exercise when you feel ready. Each
            exercise keeps its own progression.
          </p>
          <ol>
            {track.stages.map((stage, index) => {
              const here = stage.position === track.position;
              return (
                <li
                  key={stage.position}
                  aria-current={here ? 'step' : undefined}
                  className="relative flex gap-3 pb-4 last:pb-0"
                >
                  {index < track.stages.length - 1 && (
                    <span
                      aria-hidden
                      className="absolute top-3 -bottom-1 left-[6px] w-0.5 bg-workout-border"
                    />
                  )}
                  <span
                    aria-hidden
                    className={
                      'relative mt-1 size-3.5 shrink-0 rounded-full border-2 ' +
                      (here
                        ? 'border-workout-accent bg-workout-accent'
                        : 'border-workout-muted bg-workout')
                    }
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <p
                        className={
                          'text-body ' +
                          (here ? 'font-semibold' : 'text-workout-soft')
                        }
                      >
                        Stage {stage.position} · {stage.name}
                      </p>
                      <p
                        className={
                          'text-caption font-semibold uppercase tracking-wider ' +
                          (here ? 'text-workout-accent' : 'text-workout-muted')
                        }
                      >
                        {here
                          ? 'You are here'
                          : stage.position < track.position
                            ? 'Easier'
                            : 'Harder'}
                      </p>
                    </div>
                    <p className="text-label font-normal text-workout-muted">
                      {[
                        target(stage),
                        stage.restSec && stage.restSec + ' s rest',
                        stage.effort,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    {here && stage.moveOn && (
                      <p className="mt-1 text-label font-normal text-workout-muted">
                        Ready to move on: top of the rep range on every set,{' '}
                        {stage.moveOn.sessions} sessions in a row, after at
                        least {stage.moveOn.weeks} weeks.
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          {next ? (
            <Button
              type="button"
              className="h-auto min-h-13 whitespace-normal rounded-xl border border-workout-accent px-4 py-2.5 bg-transparent text-body text-workout-accent"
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
          <DialogTitle className="pr-8 text-body leading-tight font-semibold">
            Move to the next exercise stage?
          </DialogTitle>
          <DialogDescription className="text-body text-workout-muted">
            {data?.name} → {next?.name} (stage {next?.position}). Your previous
            exercise progression and workout history stay saved.
            {effect && ' ' + effect}
          </DialogDescription>
          <Button
            type="button"
            disabled={saving || !online}
            className="h-auto min-h-12 whitespace-normal bg-workout-accent text-body text-workout-on-accent"
            onClick={async () => {
              if (!track || !next || saving) return;
              if (!isOnline()) {
                setError('Reconnect to change exercise stages.');
                setConfirm(false);
                return;
              }
              setSaving(true);
              try {
                await advanceExercise(userId, itemId, track.id, track.position);
                setConfirm(false);
                toast.success(await onChanged());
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
            disabled={saving}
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
