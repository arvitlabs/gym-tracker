import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { StepForward } from 'lucide-react';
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
  const { exercise } = item;
  const hasTargets = ['WEIGHT_REPS', 'REPS', 'REPS_PER_SIDE'].includes(
    exercise.targetType ?? '',
  );
  return (
    <li
      data-item-id={item.id}
      className={
        'flex min-h-[52px] items-center gap-1.5 rounded-xl bg-workout py-0.5 pr-0.5 pl-2 ' +
        (highlighted ? 'ring-2 ring-workout-accent' : '')
      }
    >
      {handle}
      <Link
        to={'/plan/exercises/' + item.id}
        className="flex min-h-11 min-w-0 flex-1 flex-col justify-center gap-0.5 rounded-lg py-1 text-left focus-visible:outline-2 focus-visible:outline-workout-accent"
      >
        <span className="text-body leading-tight font-semibold">
          {exercise.name}
        </span>
        <span className="font-display text-body leading-tight font-semibold text-workout-muted">
          {target(item.dose)}
        </span>
      </Link>
      {hasTargets && (
        <Button
          asChild
          variant="ghost"
          size="icon"
          className="size-11 shrink-0 text-[#8FD694]"
          aria-label={'Exercise progression for ' + exercise.name}
        >
          <Link to={'/plan/exercises/' + item.id + '/progression'}>
            <StepForward aria-hidden className="size-[18px]" />
          </Link>
        </Button>
      )}
    </li>
  );
}
