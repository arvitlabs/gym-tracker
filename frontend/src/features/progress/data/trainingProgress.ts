import { sessionRequest } from '../../account/data/session';
import type { StoredProgress } from '../../workout/data/activeWorkout';
import type { CompletedWorkout } from '../../workout/data/workoutDraft';
import { localDate, workoutDays } from '../../workout/data/workoutSummary';

export type ServerProgress = {
  days: string[];
  weekTarget: number | null;
  monthTarget: number | null;
  lastWeekTarget: number | null;
  finishedToday: { id: string; sourceDayId: string }[];
  doneThisWeek: string[];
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
  finishedToday: { id: string; sourceDayId: string }[];
  /** Plan days whose workout counted as a workout day this week. */
  doneThisWeek: Set<string>;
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

const mondayOf = (date: string) => shift(date, -weekdayIndex(date));

export function toStored(
  userId: string,
  today: string,
  progress: ServerProgress,
): StoredProgress {
  return {
    userId,
    week: mondayOf(today),
    days: progress.days,
    weekTarget: progress.weekTarget,
    monthTarget: progress.monthTarget,
    lastWeekTarget: progress.lastWeekTarget,
    finished: progress.finishedToday.map((entry) => ({
      ...entry,
      date: today,
    })),
    done: progress.doneThisWeek,
  };
}

/** Add waiting workouts to the saved progress. Each date counts once. */
export function combineProgress(
  today: string,
  saved: StoredProgress | null,
  phone: CompletedWorkout[],
  planDays: number | null,
): TrainingProgress {
  const days = new Set([...(saved?.days ?? []), ...phone.flatMap(workoutDays)]);
  const monday = mondayOf(today);
  const count = (from: string, before: string) =>
    [...days].filter((day) => day >= from && day < before).length;
  const waiting = phone
    .filter((workout) => localDate(workout.endedAt) === today)
    .reverse();
  const known = new Set(waiting.map(({ id }) => id));
  const target = saved ? saved.weekTarget : planDays;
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
      target: saved ? saved.monthTarget : target && target * 4,
    },
    lastWeek: {
      count: count(shift(monday, -7), monday),
      // Saved progress can be a week old when the phone has been offline.
      target:
        saved?.week === monday
          ? saved.lastWeekTarget
          : saved?.week === shift(monday, -7)
            ? saved.weekTarget
            : null,
    },
    finishedToday: [
      ...waiting.map(({ id, sourceDayId }) => ({ id, sourceDayId })),
      ...(saved?.finished ?? []).filter(
        ({ id, date }) => date === today && !known.has(id),
      ),
    ],
    doneThisWeek: new Set([
      ...(saved?.week === monday ? (saved.done ?? []) : []),
      ...phone
        .filter((workout) => workoutDays(workout).some((day) => day >= monday))
        .map(({ sourceDayId }) => sourceDayId),
    ]),
  };
}
