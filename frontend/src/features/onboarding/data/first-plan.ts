import { sessionRequest } from '../../account/data/session';
import type { OnboardingAnswers } from '../OnboardingProvider';

export function generatePlan(a: OnboardingAnswers) {
  return sessionRequest('/onboarding/plan', {
    heightCm: Number(a.height),
    weightKg: Number(a.weight),
    age: Number(a.age),
    gender: a.gender,
    goal: a.goal === 'Build muscle' ? 'BUILD_MUSCLE' : 'GENERAL_FITNESS',
    experience: a.experience.toUpperCase(),
    location: a.location.toUpperCase(),
    trainingDays: a.days,
    deskJob: a.deskJob ? a.deskJob === 'Yes' : undefined,
    painAreas: a.painAreas,
    postureConcerns: a.postureConcerns,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
}

type SavedDay = {
  weekday: string;
  position: number;
  focus: string;
  exerciseCount: number;
};
export async function loadPlan() {
  const result = await sessionRequest('/onboarding/plan');
  const days: SavedDay[] = result.days;
  return {
    title: 'Gym ' + days.length + '-day',
    style: 'split',
    equipment: 'full gym',
    week: [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ].map((name) => {
      const day = days.find((d) => d.weekday === name.toUpperCase());
      return {
        weekday: name.slice(0, 3),
        label: day ? 'Day ' + day.position : 'Rest',
        focus: day?.focus ?? 'Rest & recover',
        exerciseCount: day?.exerciseCount ?? null,
      };
    }),
  };
}
