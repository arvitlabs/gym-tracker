import { useLayoutEffect, useRef } from 'react';
import { RouteHeader } from './PageLayout';
import { Outlet, useOutletContext, useLocation } from 'react-router';
import BottomNavigation from './BottomNavigation';

export default function AppLayout({
  start,
  children,
}: {
  /** The round button in the middle of the bottom navigation. */
  start: React.ReactNode;
  children: React.ReactNode;
}) {
  const account = useOutletContext();
  const { pathname } = useLocation();
  const content = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    content.current?.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="flex h-full flex-col bg-workout font-body text-workout-text">
      <div
        ref={content}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <RouteHeader />
        <Outlet context={account} />
      </div>
      {children}
      <BottomNavigation start={start} />
    </div>
  );
}
