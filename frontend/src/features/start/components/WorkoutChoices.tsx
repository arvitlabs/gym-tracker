import type { WorkoutDay } from '../../plan/data/week';
import { weekdayName } from '../data/startChoices';

/** The week's workouts, as in the prototype's Start sheet. */
export default function WorkoutChoices({
  days,
  today,
  selected,
  detail,
  onPick,
}: {
  days: WorkoutDay[];
  today: string;
  selected: string | null;
  detail: (day: WorkoutDay) => string;
  onPick: (dayId: string) => void;
}) {
  return (
    <section aria-labelledby="workout-choices" className="grid gap-2">
      <h3
        id="workout-choices"
        className="text-caption font-bold tracking-wider text-workout-muted uppercase"
      >
        Do a different workout today
      </h3>
      <ul className="grid gap-2">
        {days.map((day) => {
          const on = day.id === selected;
          return (
            <li key={day.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onPick(day.id)}
                className={
                  'flex min-h-[60px] w-full items-center gap-3 rounded-2xl border px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-workout-accent ' +
                  (on
                    ? 'border-workout-accent bg-workout-border'
                    : 'border-workout-border hover:bg-workout-border')
                }
              >
                <span
                  className={
                    'w-9 shrink-0 font-display text-week-focus font-bold uppercase ' +
                    (day.weekday === today
                      ? 'text-workout-accent'
                      : 'text-workout-muted')
                  }
                >
                  {weekdayName(day.weekday).slice(0, 3)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-body font-semibold">
                    {day.focus}
                  </span>
                  <span className="block text-week-meta text-workout-muted">
                    {detail(day)}
                  </span>
                </span>
                <span
                  aria-hidden
                  className={
                    'size-[22px] shrink-0 rounded-full border-2 ' +
                    (on
                      ? 'border-workout-accent bg-workout-accent'
                      : 'border-workout-border-strong')
                  }
                />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
