import { sessionRequest } from '../../account/data/session';
import type { ExerciseMedia } from './exerciseMedia';

export const weekdays = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];
type Dose = {
  targetSets?: { reps: number; weightKg: string | null }[];
  reps?: number;
  repMin?: number | null;
  repMax?: number | null;
  timeSec?: number | null;
  timeMinSec?: number;
  timeMaxSec?: number;
  breaths?: number;
  breathsMin?: number;
  breathsMax?: number;
  positions?: number;
  sets?: number;
  perSide?: boolean;
  holdSec?: number;
  note?: string;
  weightKg?: string;
};
const sections: Record<string, { title: string; color: string }> = {
  WARMUP: { title: 'Warm-up', color: 'var(--color-workout-warmup)' },
  MAIN: { title: 'Main', color: 'var(--color-workout-accent)' },
  COOLDOWN: { title: 'Stretch', color: 'var(--color-workout-cooldown)' },
};
export function sectionInfo(name: string) {
  return sections[name] ?? { ...sections.MAIN, title: name };
}

// Warm-ups and stretches are completion-only, so only main exercises progress.
export function hasProgression(section: string, targetType?: string) {
  return (
    section === 'MAIN' &&
    ['WEIGHT_REPS', 'REPS', 'REPS_PER_SIDE'].includes(targetType ?? '')
  );
}

export type Movement = {
  id: string;
  targetId?: string | null;
  exercise: {
    id: string;
    name: string;
    targetType?: string;
    instructions: string[];
    commonMistakes: string[];
    /** Missing in a week saved before GT-11. */
    media?: ExerciseMedia[];
    targets?: { role: 'PRIMARY' | 'SECONDARY'; muscle: string; part: string }[];
  };
  dose: Dose | null;
  stage: {
    id?: string;
    position: number;
    restSec: number;
    effort: string;
    notes: string | null;
  } | null;
};
export type WorkoutDay = {
  id: string;
  weekday: string;
  position: number;
  focus: string;
  sections: {
    id: string;
    name: string;
    items: (Movement | { id: string; cue: string })[];
  }[];
};

export type Week = {
  planId: string;
  version: number;
  location?: 'GYM' | 'HOME';
  days: WorkoutDay[];
};
export type SwapRequest = {
  requestId: string;
  planId: string;
  version: number;
  from: string;
  to: string;
  dayId: string;
  targetDayId: string | null;
};

export async function loadWeek(userId: string): Promise<Week> {
  return sessionRequest('/plans/active/week?schedule=true', undefined, userId);
}

export async function swapDays(
  request: SwapRequest,
  userId: string,
): Promise<void> {
  await sessionRequest('/plans/active/week/swap', request, userId);
}

function range(low?: number | null, high?: number | null) {
  return low === high || !high ? low : low + '–' + high;
}

/** Consecutive equal sets as one label, such as “3 × 10 reps @ 40 kg”. */
export function setGroups(
  sets: { reps: number; weightKg: number | string | null }[],
  unset = '',
) {
  const groups: { count: number; label: string }[] = [];
  for (const { reps, weightKg } of sets) {
    const label =
      reps + ' reps' + (weightKg === null ? unset : ` @ ${weightKg} kg`);
    const last = groups.at(-1);
    if (last?.label === label) last.count++;
    else groups.push({ count: 1, label });
  }
  return groups.map(({ count, label }) =>
    count > 1 ? `${count} × ${label}` : label,
  );
}

export function target(d: Dose | null) {
  if (!d) return '';
  if (d.targetSets) return setGroups(d.targetSets).join(' · ');
  const details = [];
  if (d.positions) details.push(d.positions + ' positions');
  if (d.sets) details.push(d.sets + (d.sets === 1 ? ' set' : ' sets'));
  if (d.reps || d.repMin)
    details.push((d.reps ?? range(d.repMin, d.repMax)) + ' reps');
  if (d.timeSec || d.timeMinSec)
    details.push(
      d.timeSec && d.timeSec % 60 === 0
        ? d.timeSec / 60 + ' min'
        : (d.timeSec ?? range(d.timeMinSec, d.timeMaxSec)) + ' s',
    );
  if (d.breaths || d.breathsMin)
    details.push((d.breaths ?? range(d.breathsMin, d.breathsMax)) + ' breaths');
  if (d.holdSec) details.push('hold ' + d.holdSec + ' s');
  if (d.perSide) details.push('each side');
  if (d.weightKg) details.push(d.weightKg + ' kg');
  if (d.note) details.push(d.note);
  return details.join(' · ');
}

export async function reorderItems(
  userId: string,
  request: {
    planId: string;
    dayId: string;
    sectionId: string;
    version: number;
    itemIds: string[];
  },
) {
  await sessionRequest('/plans/active/week/reorder', request, userId);
}

export async function resetPlan(
  userId: string,
  request: { planId: string; version: number },
) {
  await sessionRequest('/plans/active/reset', request, userId);
}
