import { sessionRequest } from '../../account/data/session';

export type Goal = 'BUILD_MUSCLE' | 'GENERAL_FITNESS';
export type Experience = 'BEGINNER' | 'INTERMEDIATE';
export type Profile = {
  heightCm: number;
  weightKg: number;
  age: number;
  goal: Goal;
  experience: Experience;
  location: 'GYM' | 'HOME';
  plan: { location: 'GYM' | 'HOME'; trainingDays: number } | null;
};
/** Form text, kept as typed until it is saved. */
export type ProfileForm = {
  height: string;
  weight: string;
  age: string;
  goal: Goal;
  experience: Experience;
};
export type ProfileErrors = Partial<
  Record<'height' | 'weight' | 'age', string>
>;

export const goals: [Goal, string][] = [
  ['BUILD_MUSCLE', 'Build muscle'],
  ['GENERAL_FITNESS', 'General fitness'],
];
export const experiences: [Experience, string][] = [
  ['BEGINNER', 'Beginner'],
  ['INTERMEDIATE', 'Intermediate'],
];

export function toForm(profile: Profile): ProfileForm {
  return {
    height: String(profile.heightCm),
    weight: String(profile.weightKg),
    age: String(profile.age),
    goal: profile.goal,
    experience: profile.experience,
  };
}

export function profileErrors(form: ProfileForm): ProfileErrors {
  const errors: ProfileErrors = {};
  for (const key of ['height', 'weight'] as const) {
    const value = form[key].trim();
    if (
      !/^\d+(\.\d{1,2})?$/.test(value) ||
      Number(value) <= 0 ||
      Number(value) > 999.99
    )
      errors[key] =
        `Enter your ${key} as a positive number up to 999.99, with at most two decimal places.`;
  }
  const age = form.age.trim();
  if (!/^\d+$/.test(age) || Number(age) < 1 || Number(age) > 2147483647)
    errors.age = 'Enter your age as a positive whole number.';
  return errors;
}

export function loadProfile(userId: string): Promise<Profile> {
  return sessionRequest('/profile', undefined, userId);
}

export function saveProfile(
  userId: string,
  form: ProfileForm,
): Promise<Profile> {
  return sessionRequest(
    '/profile',
    {
      heightCm: Number(form.height),
      weightKg: Number(form.weight),
      age: Number(form.age),
      goal: form.goal,
      experience: form.experience,
    },
    userId,
  );
}
