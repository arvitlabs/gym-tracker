import { useContext } from 'react';
import { Navigate } from 'react-router';
import { ArrowDownUp, Check } from 'lucide-react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Paper from '@mui/material/Paper';
import { Button } from '@/components/ui/button';
import { OnboardingContext } from '../OnboardingLayout';
import { getSamplePlanResult } from '../data/sample-plan-result';

export default function PlanPreviewPage() {
  const context = useContext(OnboardingContext);
  if (!context?.answers.goal) return <Navigate to="/onboarding" replace />;
  const { location, days, experience } = context.answers;
  if (
    (location !== 'Gym' && location !== 'Home') ||
    (days !== 4 && days !== 5) ||
    !experience
  )
    return <Navigate to="/onboarding/preferences" replace />;

  const plan = getSamplePlanResult(location, days);

  return (
    <main className="flex flex-1 flex-col bg-[#131411] px-5 pb-9 pt-6 text-[#F3F1EA] sm:px-8">
      <section
        className="mx-auto flex w-full max-w-[390px] flex-1 flex-col gap-[18px]"
        aria-labelledby="plan-preview-title"
      >
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-2 text-caption font-semibold uppercase tracking-widest text-[#FF7A3D]">
            <Check className="size-4" aria-hidden="true" />
            Sample plan preview
          </p>
          <h2
            id="plan-preview-title"
            className="font-display text-display font-bold uppercase"
          >
            {plan.title}
            <br />
            {plan.style}
          </h2>
          <p className="text-body text-[#A3A197]">
            {days} training days · {plan.week.length - days} rest days ·{' '}
            {plan.equipment}
          </p>
        </div>

        <div className="grid grid-cols-7 gap-1" aria-hidden="true">
          {plan.week.map(({ weekday, exerciseCount }) => (
            <div
              key={weekday}
              className="flex flex-col items-center gap-1.5 text-caption font-semibold text-[#A3A197]"
            >
              <span
                className={`h-1.5 w-full rounded-full ${exerciseCount === null ? 'bg-[#3A3B35]' : 'bg-[#FF7A3D]'}`}
              />
              <span>{weekday[0]}</span>
            </div>
          ))}
        </div>

        <Paper
          variant="outlined"
          className="overflow-hidden rounded-[18px] border-[#2E2F2A] bg-transparent text-inherit"
        >
          <List
            disablePadding
            aria-label="Sample training week"
            className="divide-y divide-[#2E2F2A]"
          >
            {plan.week.map(({ weekday, label, focus, exerciseCount }) => (
              <ListItem
                key={weekday}
                disableGutters
                className={`grid min-h-[58px] grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-2 px-3 py-1.5 sm:gap-3 sm:px-4 ${exerciseCount === null ? 'text-[#A3A197]' : 'bg-[#1E1F1B]'}`}
              >
                <div className="flex flex-col">
                  <span
                    className={`font-display text-body font-bold uppercase ${exerciseCount === null ? '' : 'text-[#FF7A3D]'}`}
                  >
                    {label}
                  </span>
                  <span className="text-caption text-[#A3A197]">{weekday}</span>
                </div>
                <span className="text-body font-semibold">{focus}</span>
                {exerciseCount !== null && (
                  <span className="text-right text-caption text-[#A3A197]">
                    {exerciseCount} exercises
                  </span>
                )}
              </ListItem>
            ))}
          </List>
        </Paper>

        <div
          className="mt-auto flex flex-col gap-2.5"
          aria-describedby="preview-actions"
        >
          <Button
            disabled
            className="min-h-16 w-full rounded-2xl bg-[#FF7A3D] font-display [font-size:var(--text-brand)] font-bold uppercase tracking-wide text-[#1A0E06] disabled:opacity-75"
          >
            Looks good
          </Button>
          <Button
            disabled
            variant="outline"
            className="min-h-[52px] w-full rounded-[14px] border-[#3A3B35] bg-transparent [font-size:var(--text-body)] font-semibold text-[#F3F1EA] disabled:opacity-75"
          >
            <ArrowDownUp aria-hidden="true" />
            Reorder days
          </Button>
          <p
            id="preview-actions"
            className="text-center text-caption text-[#A3A197]"
          >
            These actions become available when you generate a plan.
          </p>
        </div>
      </section>
    </main>
  );
}
