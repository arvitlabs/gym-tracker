import { Calendar, ChartLine, House, Play, UserRound } from 'lucide-react';
import { NavLink } from 'react-router';
import { Button } from '@/components/ui/button';

const tabs = [
  { label: 'Today', icon: House, to: '/home' },
  { label: 'Plan', icon: Calendar, to: '/plan' },
  { label: 'Start', icon: Play, to: null },
  { label: 'Progress', icon: ChartLine, to: '/progress' },
  { label: 'Profile', icon: UserRound, to: '/profile' },
];

export default function BottomNavigation() {
  return (
    <nav
      aria-label="Main"
      className="relative shrink-0 border-t border-workout-border bg-workout px-2 pt-2 pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {tabs.map(({ label, icon: Icon, to }) => {
          const start = label === 'Start';
          const content = (
            <>
              <span
                className={
                  start
                    ? '-mt-[26px] grid size-[58px] place-items-center rounded-full bg-workout-accent text-workout-on-accent ring-[6px] ring-workout'
                    : ''
                }
              >
                <Icon
                  aria-hidden="true"
                  className="size-6"
                  fill={start ? 'currentColor' : 'none'}
                />
              </span>
              {label}
            </>
          );
          const style =
            'flex min-h-11 flex-col items-center gap-1 rounded-xl text-caption font-semibold text-workout-muted focus-visible:outline-2 focus-visible:outline-workout-accent';
          return to ? (
            <NavLink
              key={label}
              to={to}
              className={
                style + ' py-2 aria-[current=page]:text-workout-accent'
              }
            >
              {content}
            </NavLink>
          ) : (
            <Button
              key={label}
              disabled
              variant="ghost"
              className={
                style +
                ' h-auto px-0 disabled:opacity-100 ' +
                (start ? 'pt-0 text-workout-text' : 'py-2')
              }
            >
              {content}
            </Button>
          );
        })}
      </div>
    </nav>
  );
}
