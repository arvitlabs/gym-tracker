import { shift, weekdayIndex } from '../data/trainingProgress';

const letters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function MonthCalendar({
  today,
  days,
}: {
  today: string;
  days: Set<string>;
}) {
  const month = today.slice(0, 7);
  const first = month + '-01';
  const dates: string[] = [];
  for (let date = first; date.startsWith(month); date = shift(date, 1))
    dates.push(date);
  const trained = dates.filter((date) => days.has(date));
  const day = (date: string) => Number(date.slice(8));
  return (
    <div
      role="img"
      aria-label={
        trained.length
          ? 'Workout days this month: ' + trained.map(day).join(', ')
          : 'No workout days this month yet'
      }
    >
      <div
        aria-hidden
        className="grid grid-cols-7 gap-1.5 text-center text-caption"
      >
        {letters.map((letter, index) => (
          <span key={index} className="font-semibold text-workout-muted">
            {letter}
          </span>
        ))}
        {dates.map((date, index) => (
          <span
            key={date}
            style={
              index === 0
                ? { gridColumnStart: weekdayIndex(date) + 1 }
                : undefined
            }
            className={
              'grid h-7 place-items-center rounded-lg ' +
              (days.has(date)
                ? 'bg-workout-accent font-bold text-workout-on-accent'
                : 'bg-workout-border/50 text-workout-muted') +
              (date === today
                ? ' outline-2 outline-offset-1 outline-workout-text'
                : '') +
              (date > today ? ' opacity-50' : '')
            }
          >
            {day(date)}
          </span>
        ))}
      </div>
    </div>
  );
}
