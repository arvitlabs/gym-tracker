import ExerciseDetailsPage from './features/plan/pages/ExerciseDetailsPage';
import ExerciseProgressionPage from './features/plan/pages/ExerciseProgressionPage';
import ConnectionLayer from './features/connection/components/ConnectionLayer';
import StartButton from './features/start/components/StartButton';
import StartWorkoutLayer from './features/start/components/StartWorkoutLayer';
import WorkoutSync from './features/workout/components/WorkoutSync';
import WeekSync from './features/plan/components/WeekSync';
import AppLayout from './components/layout/AppLayout';
import AccountSummary from './features/account/pages/AccountSummary';
import WeekPage from './features/plan/pages/WeekPage';
import TodayPage from './features/today/pages/TodayPage';
import WorkoutPage from './features/workout/pages/WorkoutPage';
import WorkoutCompletePage from './features/workout/pages/WorkoutCompletePage';
import ProfilePage from './features/profile/pages/ProfilePage';
import PastWorkoutPage from './features/progress/pages/PastWorkoutPage';
import ProgressPage from './features/progress/pages/ProgressPage';
import SavedPlanPage from './features/onboarding/pages/SavedPlanPage';
import PageLayout from './components/layout/PageLayout';
import SignUpPage from './features/account/pages/SignUpPage';
import SignInPage from './features/account/pages/SignInPage';
import VerifyPhonePage from './features/account/pages/VerifyPhonePage';
import ForgotPasswordPage from './features/account/pages/ForgotPasswordPage';
import ResetPasswordPage from './features/account/pages/ResetPasswordPage';
import OnboardingProvider from './features/onboarding/OnboardingProvider';
import BodyGoalPage from './features/onboarding/pages/BodyGoalPage';
import PreferencesPage from './features/onboarding/pages/PreferencesPage';
import LifestylePage from './features/onboarding/pages/LifestylePage';
import ReviewPage from './features/onboarding/pages/ReviewPage';
import PlanPreviewPage from './features/onboarding/pages/PlanPreviewPage';
import HealthCheckPage from './features/system/pages/HealthCheckPage';
import { createBrowserRouter, Navigate } from 'react-router';
import RequireSession from './features/account/components/RequireSession';
import WelcomePage from './features/account/pages/WelcomePage';

export const router = createBrowserRouter([
  {
    element: <PageLayout />,
    children: [
      {
        element: <RequireSession mode="entry" />,
        children: [
          {
            path: '/',
            element: <WelcomePage />,
            handle: { title: 'Gym Tracker' },
          },
        ],
      },
      {
        path: '/log-in',
        element: <SignInPage />,
        handle: { title: 'Log in', backTo: '/' },
      },
      {
        path: '/sign-up',
        element: <SignUpPage />,
        handle: { title: 'Sign up', backTo: '/' },
      },
      {
        path: '/forgot-password',
        element: <ForgotPasswordPage />,
        handle: { title: 'Forgot password', backTo: '/log-in' },
      },
      {
        path: '/reset-password',
        element: <ResetPasswordPage />,
        handle: { title: 'Reset password', backTo: '/forgot-password' },
      },
      ...(import.meta.env.DEV
        ? [
            {
              path: '/verify-phone',
              element: <VerifyPhonePage />,
              handle: {
                title: 'Verify your phone',
                backTo: '/sign-up',
                recoveryBackTo: '/forgot-password',
              },
            },
          ]
        : []),
      {
        path: '/health-check',
        element: <HealthCheckPage />,
        handle: { title: 'Connection check', backTo: '/' },
      },
      {
        element: <RequireSession key="setup" mode="setup" />,
        children: [
          {
            path: '/onboarding',
            element: <OnboardingProvider />,
            children: [
              {
                index: true,
                element: <BodyGoalPage />,
                handle: { title: 'About you' },
              },
              {
                path: 'preferences',
                element: <PreferencesPage />,
                handle: { title: 'How you train', backTo: '/onboarding' },
              },
              {
                path: 'lifestyle',
                element: <LifestylePage />,
                handle: {
                  title: 'Lifestyle & body',
                  backTo: '/onboarding/preferences',
                },
              },
              {
                path: 'review',
                element: <ReviewPage />,
                handle: { title: 'All set?', backTo: '/onboarding/lifestyle' },
              },
              {
                path: 'plan-preview',
                element: <PlanPreviewPage />,
                handle: { title: 'Your plan', backTo: '/onboarding/review' },
              },
            ],
          },
        ],
      },
      {
        element: <RequireSession key="first-plan" mode="first-plan" />,
        children: [
          {
            path: '/onboarding/plan',
            element: <AccountSummary />,
            handle: { title: 'Your first plan' },
          },
        ],
      },
      {
        element: <RequireSession key="saved" mode="active" />,
        children: [
          {
            path: '/plan-result',
            element: <SavedPlanPage />,
            handle: { title: 'Your plan' },
          },
        ],
      },
    ],
  },
  {
    element: <RequireSession key="app" mode="active" />,
    children: [
      {
        element: <ConnectionLayer />,
        children: [
          {
            element: <WorkoutSync />,
            children: [
              {
                element: <StartWorkoutLayer />,
                children: [
                  { path: '/workout', element: <WorkoutPage /> },
                  {
                    path: '/workout/complete/:workoutId',
                    element: <WorkoutCompletePage />,
                  },
                  {
                    element: (
                      <AppLayout start={<StartButton />}>
                        <WeekSync />
                      </AppLayout>
                    ),
                    children: [
                      {
                        path: '/home',
                        element: <TodayPage />,
                        handle: { title: 'Today' },
                      },
                      { path: '/plan', element: <WeekPage /> },
                      {
                        path: '/plan/exercises/:itemId',
                        element: <ExerciseDetailsPage />,
                        handle: {
                          title: 'Exercise details',
                          backTo: '/plan',
                          workoutBackTo: '/workout',
                        },
                      },
                      {
                        path: '/plan/exercises/:itemId/progression',
                        element: <ExerciseProgressionPage />,
                        handle: {
                          title: 'Exercise progression',
                          backTo: '/plan/exercises/:itemId',
                        },
                      },
                      {
                        path: '/progress',
                        element: <ProgressPage />,
                        handle: { title: 'Progress' },
                      },
                      {
                        path: '/progress/workouts/:workoutId',
                        element: <PastWorkoutPage />,
                        handle: { title: 'Past workout', backTo: '/progress' },
                      },
                      {
                        path: '/profile',
                        element: <ProfilePage />,
                        handle: { title: 'Profile' },
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
