import { ArrowLeft } from 'lucide-react';
import { Link, Outlet, useMatches, useSearchParams } from 'react-router';

export type PageHeader = {
  title: string;
  backTo?: string;
  workoutBackTo?: string;
  recoveryBackTo?: string;
};

export function RouteHeader() {
  const matches = useMatches();
  const [params] = useSearchParams();
  const routeParams = matches.at(-1)?.params ?? {};
  const meta = matches.at(-1)?.handle as PageHeader | undefined;
  if (!meta) return null;
  const { title, backTo, recoveryBackTo, workoutBackTo } = meta;
  const fromWorkout = params.get('from') === 'workout';
  const back =
    workoutBackTo && fromWorkout
      ? workoutBackTo
      : recoveryBackTo && params.get('purpose') === 'recovery'
        ? recoveryBackTo
        : backTo;
  return (
    <header className="border-b border-workout-border-strong bg-workout px-4 pt-[var(--safe-top,env(safe-area-inset-top))] text-workout-text">
      <div className="mx-auto flex min-h-14 max-w-screen-lg items-center gap-3 py-1">
        {back && (
          <Link
            to={
              back.replace(/:([A-Za-z]+)/g, (_, key: string) =>
                encodeURIComponent(routeParams[key] ?? ''),
              ) +
              // Keep the way back to the workout through nested screens.
              (fromWorkout && !workoutBackTo ? '?from=workout' : '')
            }
            aria-label="Back"
            className="grid size-11 shrink-0 place-items-center rounded-xl focus-visible:outline-2 focus-visible:outline-workout-accent"
          >
            <ArrowLeft aria-hidden="true" />
          </Link>
        )}
        <h1 className="font-display text-title">{title}</h1>
      </div>
    </header>
  );
}

export default function PageLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <RouteHeader />
      <Outlet />
    </div>
  );
}
