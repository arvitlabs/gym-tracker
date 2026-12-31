import { sectionInfo } from '../../plan/data/week';
import type { dayParts } from '../data/startChoices';

const shown = 3;
const moves = (count: number) =>
  count ? ` · ${count} ${count === 1 ? 'move' : 'moves'}` : '';

/** The workout in a few lines: warm-up, first main exercises, the rest. */
export default function WorkoutPreview({
  parts,
}: {
  parts: ReturnType<typeof dayParts>;
}) {
  const rows = parts.flatMap((part) => {
    const { title, color } = sectionInfo(part.name);
    if (part.name !== 'MAIN')
      return [{ name: title + moves(part.moves.length), target: '', color }];
    const more = part.moves.length - shown;
    return [
      ...part.moves.slice(0, shown).map((move) => ({ ...move, color })),
      ...(more > 0 ? [{ name: `+ ${more} more`, target: '', color }] : []),
    ];
  });
  return (
    <ul className="rounded-2xl bg-workout px-3.5">
      {rows.map((row, index) => (
        <li
          key={index}
          className="flex min-h-11 items-center justify-between gap-3 border-t border-workout-border py-2 text-body first:border-t-0"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden
              className="h-4 w-1 shrink-0 rounded-sm"
              style={{ backgroundColor: row.color }}
            />
            {row.name}
          </span>
          {row.target && (
            <span className="max-w-[50%] text-right text-label text-workout-muted">
              {row.target}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
