import { sessionRequest } from '../../account/data/session';
import type { CompletedWorkout } from '../../workout/data/workoutDraft';
import { localDate, workoutDays } from '../../workout/data/workoutSummary';

export type ServerProgress = {
  days: string[];
  weekTarget: number | null;
  monthTarget: number | null;
  lastWeekTarget: number | null;
  finishedToday: { id: string; sourceDayId: string }[];
};
export type Period = { count: number; target: number | null };
export type TrainingProgress = {
  days: Set<string>;
  week: Period & {
    /** Days left this week that could still count, including today. */
    left: number;
  };
  month: Period;
  lastWeek: Period;
  finishedToday: { id: string; sourceDayId: string; onPhone: boolean }[];
};

const dayMs = 86400000;
const parse = (date: string) => Date.parse(date + 'T00:00:00Z');
export const shift = (date: string, days: number) =>
  new Date(parse(date) + days * dayMs).toISOString().slice(0, 10);
/** 0 for Monday through 6 for Sunday. */
export const weekdayIndex = (date: string) =>
  (new Date(parse(date)).getUTCDay() + 6) % 7;

export function loadProgress(
  userId: string,
  today: string,
): Promise<ServerProgress> {
  const query = new URLSearchParams({
    today,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  return sessionRequest('/workouts/progress?' + query, undefined, userId);
}

/** Add this phone's workouts to the server's days. Each date counts once. */
export function combineProgress(
  today: string,
  server: ServerProgress | null,
  phone: CompletedWorkout[],
  planDays: number | null,
): TrainingProgress {
  const days = new Set([
    ...(server?.days ?? []),
    ...phone.flatMap(workoutDays),
  ]);
  const monday = shift(today, -weekdayIndex(today));
  const count = (from: string, before: string) =>
    [...days].filter((day) => day >= from && day < before).length;
  const finished = phone
    .filter((workout) => localDate(workout.endedAt) === today)
    .reverse()
    .map(({ id, sourceDayId }) => ({ id, sourceDayId, onPhone: true }));
  const known = new Set(finished.map(({ id }) => id));
  const target = server ? server.weekTarget : planDays;
  return {
    days,
    week: {
      count: count(monday, shift(monday, 7)),
      target,
      left: 7 - weekdayIndex(today) - (days.has(today) ? 1 : 0),
    },
    month: {
      count: [...days].filter((day) => day.startsWith(today.slice(0, 7)))
        .length,
      target: server ? server.monthTarget : target && target * 4,
    },
    lastWeek: {
      count: count(shift(monday, -7), monday),
      target: server?.lastWeekTarget ?? null,
    },
    finishedToday: [
      ...finished,
      ...(server?.finishedToday ?? [])
        .filter(({ id }) => !known.has(id))
        .map((entry) => ({ ...entry, onPhone: false })),
    ],
  };
}
