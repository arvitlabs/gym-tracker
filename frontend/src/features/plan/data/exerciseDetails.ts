import { sessionRequest } from '../../account/data/session';
import type { Movement } from './week';

export type ExerciseDetails = Movement & { focus: string; section: string };

export function loadExerciseDetails(
  userId: string,
  itemId: string,
): Promise<ExerciseDetails> {
  return sessionRequest(
    '/plans/active/items/' + encodeURIComponent(itemId),
    undefined,
    userId,
  );
}
