export type AccountView = {
  userId: string;
  name: string;
  destination: '/onboarding' | '/onboarding/plan' | '/home';
};
export type SessionResponseDto = AccountView & { accessToken: string };
