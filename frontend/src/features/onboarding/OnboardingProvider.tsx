import { createContext, useState } from 'react';
import { Outlet } from 'react-router';

export type BodyGoal = {
  height: string;
  weight: string;
  age: string;
  gender: string;
  goal: string;
};

export type OnboardingAnswers = BodyGoal & {
  experience: string;
  location: string;
  days: number | null;
  deskJob: string;
  painAreas: string[];
  postureConcerns: string[];
};

export const OnboardingContext = createContext<{
  answers: OnboardingAnswers;
  setAnswers: (answers: OnboardingAnswers) => void;
} | null>(null);

export default function OnboardingProvider() {
  const [answers, setAnswers] = useState<OnboardingAnswers>({
    height: '',
    weight: '',
    age: '',
    gender: '',
    goal: '',
    experience: '',
    location: '',
    days: null,
    deskJob: '',
    painAreas: [],
    postureConcerns: [],
  });

  return (
    <OnboardingContext.Provider value={{ answers, setAnswers }}>
      <Outlet />
    </OnboardingContext.Provider>
  );
}
