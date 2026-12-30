import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { hasProgression, target, type Movement } from '../data/week';

export default function ExerciseRow({
  item,
  section,
  handle,
  highlighted,
}: {
  item: Movement;
  section: string;
  handle: ReactNode;
  highlighted: boolean;
}) {
  const { exercise } = item;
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
      {hasProgression(section, exercise.targetType) && (
        <Button
          asChild
          variant="ghost"
          size="icon"
          className="size-11 shrink-0 text-workout-good"
          aria-label={'Exercise progression for ' + exercise.name}
        >
          <Link to={'/plan/exercises/' + item.id + '/progression'}>
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-[18px]"
            >
              <path d="M4 18h5v-5h5V8h6" />
            </svg>
          </Link>
        </Button>
      )}
    </li>
  );
}
