import type { Period } from '../data/trainingProgress';

const circumference = 2 * Math.PI * 50;

export default function WeekRing({ week }: { week: Period }) {
  const share = week.target ? Math.min(1, week.count / week.target) : 0;
  return (
    <div
      role="img"
      aria-label={
        week.target
          ? `${week.count} of ${week.target} workout days this week`
          : `${week.count} workout days this week`
      }
      className="relative size-28 shrink-0"
    >
      <svg viewBox="0 0 116 116" aria-hidden className="size-full -rotate-90">
        <circle
          cx="58"
          cy="58"
          r="50"
          fill="none"
          strokeWidth="11"
          className="stroke-workout-border"
        />
        {share > 0 && (
          <circle
            cx="58"
            cy="58"
            r="50"
            fill="none"
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={`${share * circumference} ${circumference}`}
            className="stroke-workout-accent"
          />
        )}
      </svg>
      <div
        aria-hidden
        className="absolute inset-0 grid place-content-center text-center"
      >
        <p className="font-display text-title leading-none font-bold">
          {week.count}
          {week.target && (
            <span className="text-workout-muted">/{week.target}</span>
          )}
        </p>
        <p className="mt-0.5 text-caption font-semibold tracking-wider text-workout-muted uppercase">
          This week
        </p>
      </div>
    </div>
  );
}
