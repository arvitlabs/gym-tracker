import { useState, useEffect } from 'react';
import { Navigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { AccountApiError } from '../../account/data/session';
import PlanResult from '../components/PlanResult';
import { loadPlan } from '../data/first-plan';
export default function SavedPlanPage() {
  const [plan, setPlan] = useState<Awaited<ReturnType<typeof loadPlan>>>();
  const [failed, setFailed] = useState(false);
  const [redirect, setRedirect] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    loadPlan()
      .then((data) => {
        if (active) setPlan(data);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof AccountApiError && err.status === 401)
          setRedirect('/log-in');
        else if (err instanceof AccountApiError && err.status === 404)
          setRedirect('/onboarding');
        else setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  if (redirect) return <Navigate to={redirect} replace />;
  if (failed)
    return (
      <main role="alert">
        Could not load your plan.{' '}
        <Button
          onClick={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
        >
          Retry
        </Button>
      </main>
    );
  if (!plan) return <main role="status">Loading your plan…</main>;
  return (
    <PlanResult
      plan={plan}
      days={plan.week.filter((d) => d.exerciseCount !== null).length}
      saved
    />
  );
}
