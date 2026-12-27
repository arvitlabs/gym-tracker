import type { ReactNode } from 'react';
import { StepForward } from 'lucide-react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { target, type Movement } from '../data/week';

export default function ExerciseRow({
  item,
  handle,
  highlighted,
}: {
  item: Movement;
  handle: ReactNode;
  highlighted: boolean;
}) {
  const { stage, exercise } = item;
  return (
    <li
      data-item-id={item.id}
      className={
        'flex min-h-[52px] items-center gap-1.5 rounded-xl bg-workout py-0.5 pr-0.5 pl-2 ' +
        (highlighted ? 'ring-2 ring-workout-accent' : '')
      }
    >
      {handle}
      <Dialog>
        <DialogTrigger asChild>
          <button className="flex min-h-11 min-w-0 flex-1 flex-col justify-center gap-0.5 rounded-lg py-1 text-left focus-visible:outline-2 focus-visible:outline-workout-accent">
            <span className="text-body leading-tight font-semibold">
              {exercise.name}
            </span>
            <span className="font-display text-body leading-tight font-semibold text-workout-muted">
              {target(item.dose)}
            </span>
          </button>
        </DialogTrigger>
        <DialogContent className="max-h-[80dvh] overflow-y-auto border-workout-border bg-panel-workout font-body text-workout-text">
          <DialogTitle>{exercise.name}</DialogTitle>
          <DialogDescription className="text-workout-muted">
            {target(item.dose)}
          </DialogDescription>
          <ol className="list-decimal space-y-2 pl-5">
            {exercise.instructions.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
          {exercise.commonMistakes.length > 0 && (
            <>
              <h3 className="font-semibold">Common mistakes</h3>
              <ul className="list-disc pl-5">
                {exercise.commonMistakes.map((note, i) => (
                  <li key={i}>{note}</li>
                ))}
              </ul>
            </>
          )}
        </DialogContent>
      </Dialog>
      {stage && (
        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-11 shrink-0 text-[#8FD694]"
              aria-label={'Current stage for ' + exercise.name}
            >
              <StepForward aria-hidden className="size-[18px]" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[80dvh] overflow-y-auto border-workout-border bg-panel-workout font-body text-workout-text">
            <DialogTitle>
              Stage {stage.position} · {exercise.name}
            </DialogTitle>
            <DialogDescription className="text-workout-muted">
              {target(item.dose)} · {stage.restSec} s rest
            </DialogDescription>
            <p>{stage.effort}</p>
            {stage.notes && <p>{stage.notes}</p>}
          </DialogContent>
        </Dialog>
      )}
    </li>
  );
}
