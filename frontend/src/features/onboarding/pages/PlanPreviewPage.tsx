import { useContext } from 'react';
import { Navigate } from 'react-router';
import PlanResult from '../components/PlanResult';
import { OnboardingContext } from '../OnboardingProvider';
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

  return <PlanResult plan={plan} days={days} />;
}
