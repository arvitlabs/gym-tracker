import { isOnline } from '@/lib/connection';
import { sessionRequest } from '../../account/data/session';
import { networkFailure, savedWeek } from './offlineWeek';
import type { Movement } from './week';

export type ExerciseDetails = Movement & { focus: string; section: string };

export async function loadExerciseDetails(
  userId: string,
  itemId: string,
): Promise<ExerciseDetails> {
  if (isOnline()) {
    try {
      return await sessionRequest(
        '/plans/active/items/' + encodeURIComponent(itemId),
        undefined,
        userId,
      );
    } catch (error) {
      if (!networkFailure(error)) throw error;
    }
  }
  const week = await savedWeek(userId);
  for (const day of week?.days ?? [])
    for (const section of day.sections) {
      const item = section.items.find((entry) => entry.id === itemId);
      if (item && 'exercise' in item)
        return { ...item, focus: day.focus, section: section.name };
    }
  throw new Error(
    'Open your plan online first to save these exercise details on this device.',
  );
}
