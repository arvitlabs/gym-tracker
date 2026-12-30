import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import type { HistoryEntry } from '../data/history';

function date({ startedAt, timeZone }: HistoryEntry) {
  const started = new Date(startedAt);
  const thisYear = started.getFullYear() === new Date().getFullYear();
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: thisYear ? undefined : 'numeric',
    timeZone,
  }).format(started);
}

function result({ completed, mainExercises, targetsHit }: HistoryEntry) {
  if (completed < mainExercises)
    return { label: 'Ended early', color: 'text-workout-warning' };
  return {
    label:
      targetsHit === mainExercises
        ? 'All hit'
        : `${targetsHit}/${mainExercises} hit`,
    color: 'text-workout-good',
  };
}

export default function HistoryRow({ entry }: { entry: HistoryEntry }) {
  const { label, color } = result(entry);
  const content = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block text-body leading-tight font-semibold">
          {entry.focus}
        </span>
        <span className="mt-0.5 block text-label font-normal text-workout-muted">
          {date(entry)} · {Math.floor(entry.durationSeconds / 60)} min ·{' '}
          {entry.completed}/{entry.mainExercises} main
        </span>
        {entry.upload && (
          <span className="mt-0.5 block text-label font-normal text-workout-soft">
            {entry.upload === 'FAILED'
              ? 'On this phone · Upload failed'
              : 'On this phone · Not uploaded yet'}
          </span>
        )}
      </span>
      <span
        className={
          'shrink-0 text-caption font-bold tracking-wider uppercase ' + color
        }
      >
        {label}
      </span>
    </>
  );
  const style = 'flex min-h-15 items-center gap-3 py-2.5';
  return (
    <li className="border-t border-workout-border">
      {entry.upload ? (
        <Link
          to={'/workout/complete/' + entry.id}
          className={
            style +
            ' focus-visible:outline-2 focus-visible:outline-workout-accent'
          }
        >
          {content}
          <ChevronRight
            aria-hidden
            className="size-5 shrink-0 text-workout-muted"
          />
        </Link>
      ) : (
        <div className={style}>{content}</div>
      )}
    </li>
  );
}
