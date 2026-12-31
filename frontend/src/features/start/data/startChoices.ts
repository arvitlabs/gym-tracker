import { target, weekdays, type WorkoutDay } from '../../plan/data/week';
import {
  hasActivity,
  workoutExerciseDone,
  type WorkoutDraft,
  type WorkoutExerciseDraft,
} from '../../workout/data/workoutDraft';

/** What starting a workout today does to the week. */
export type Effect = 'planned' | 'swap' | 'move' | 'extra';

const keys = weekdays.map((name) => name.toUpperCase());
export const weekdayName = (key: string) => weekdays[keys.indexOf(key)] ?? key;
const short = (key: string) => weekdayName(key).slice(0, 3);

export const byWeekday = (days: WorkoutDay[]) =>
  [...days].sort((a, b) => keys.indexOf(a.weekday) - keys.indexOf(b.weekday));

type WeekState = {
  days: WorkoutDay[];
  /** Today's weekday, such as MONDAY. */
  today: string;
  /** Plan days already done this week. */
  done: Set<string>;
  offline: boolean;
};

export function effectOf(
  day: WorkoutDay,
  { days, today, done, offline }: WeekState,
): Effect {
  if (done.has(day.id)) return 'extra';
  if (day.weekday === today) return 'planned';
  // A swap with a day that has passed would push today's workout a week.
  if (keys.indexOf(day.weekday) < keys.indexOf(today)) return 'extra';
  const scheduled = days.find((entry) => entry.weekday === today);
  if (scheduled) return done.has(scheduled.id) ? 'extra' : 'swap';
  // Offline swaps need two training days.
  return offline ? 'extra' : 'move';
}

/** One line under a workout in the list. */
export function choiceDetail(day: WorkoutDay, week: WeekState) {
  if (week.done.has(day.id))
    return day.weekday === week.today
      ? 'Done today · do it again'
      : 'Done this week · do it again';
  const effect = effectOf(day, week);
  if (effect === 'planned') return 'Planned for today';
  if (effect === 'move') return `Moves from ${short(day.weekday)} to today`;
  if (effect === 'swap') {
    const scheduled = week.days.find((entry) => entry.weekday === week.today);
    return `Swap — ${scheduled?.focus} moves to ${short(day.weekday)}`;
  }
  return 'Extra session · your week stays as planned';
}

/** What the choice changes, or null when it follows the plan. */
export function choiceNote(day: WorkoutDay, week: WeekState) {
  const effect = effectOf(day, week);
  const from = weekdayName(day.weekday);
  if (effect === 'extra') return 'Extra session. Your week stays as planned.';
  if (effect === 'move') return `${day.focus} moves from ${from} to today.`;
  if (effect === 'swap') {
    const scheduled = week.days.find((entry) => entry.weekday === week.today);
    return `Swap: ${scheduled?.focus} moves to ${from}.`;
  }
  return null;
}

type Part = { name: string; moves: { name: string; target: string }[] };

export const dayParts = (day: WorkoutDay): Part[] =>
  day.sections.map((section) => ({
    name: section.name,
    moves: section.items.flatMap((item) =>
      'exercise' in item
        ? [{ name: item.exercise.name, target: target(item.dose) }]
        : [],
    ),
  }));

export const draftParts = (draft: WorkoutDraft): Part[] =>
  draft.sections.map((section) => ({
    name: section.name,
    moves: section.items.flatMap((item) =>
      'cue' in item
        ? []
        : [{ name: item.nameSnapshot, target: target(item.targetSnapshot) }],
    ),
  }));

export function draftActivity(draft: WorkoutDraft) {
  const exercises = draft.sections
    .flatMap((section) => section.items)
    .filter((item): item is WorkoutExerciseDraft => !('cue' in item));
  return {
    total: exercises.length,
    done: exercises.filter(workoutExerciseDone).length,
    /** Exercises with at least one logged set. */
    logged: exercises.filter(hasActivity).length,
  };
}
