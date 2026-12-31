import type { ReactNode } from 'react';
import { Calendar, ChartLine, House, UserRound } from 'lucide-react';
import { NavLink } from 'react-router';

const tabs = [
  { label: 'Today', icon: House, to: '/home' },
  { label: 'Plan', icon: Calendar, to: '/plan' },
  { label: 'Progress', icon: ChartLine, to: '/progress' },
  { label: 'Profile', icon: UserRound, to: '/profile' },
];

export default function BottomNavigation({ start }: { start: ReactNode }) {
  const links = tabs.map(({ label, icon: Icon, to }) => (
    <NavLink
      key={label}
      to={to}
      className="flex min-h-11 flex-col items-center gap-1 rounded-xl py-2 text-caption font-semibold text-workout-muted focus-visible:outline-2 focus-visible:outline-workout-accent aria-[current=page]:text-workout-accent"
    >
      <Icon aria-hidden="true" className="size-6" />
      {label}
    </NavLink>
  ));
  return (
    <nav
      aria-label="Main"
      className="relative shrink-0 border-t border-workout-border bg-workout px-2 pt-2 pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {links.slice(0, 2)}
        {start}
        {links.slice(2)}
      </div>
    </nav>
  );
}
