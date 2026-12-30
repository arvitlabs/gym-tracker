import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  WorkoutDetail,
  WorkoutHistoryPage,
} from './dto/workout-history.dto';
import { hitTarget } from './helpers/workout-results';
import { WorkoutHistoryRepository } from './persistence/workout-history.repository';

const pageSize = 20;

type Muscle =
  WorkoutDetail['sections'][number]['items'][number]['muscleSnapshot'][number];

// Rows saved before roles were recorded hold plain names, which have no role.
function muscles(snapshot: unknown): Muscle[] {
  return Array.isArray(snapshot)
    ? snapshot.filter(
        (entry): entry is Muscle => Boolean(entry) && typeof entry === 'object',
      )
    : [];
}

@Injectable()
export class WorkoutHistoryService {
  constructor(private readonly history: WorkoutHistoryRepository) {}

  async list(userId: string, before?: string): Promise<WorkoutHistoryPage> {
    const after = before ? await this.history.position(userId, before) : null;
    if (before && !after)
      throw new BadRequestException('Reload your history and try again.');
    // One extra row shows whether another page exists.
    const rows = await this.history.list(userId, after, pageSize + 1);
    const page = rows.slice(0, pageSize);
    return {
      workouts: page.map((workout) => ({
        id: workout.id,
        focus: workout.sourceDay.focus,
        location: workout.location,
        startedAt: workout.startedAt,
        timeZone: workout.timeZone,
        durationSeconds: workout.durationSeconds,
        mainExercises: workout.exercises.length,
        completed: workout.exercises.filter((exercise) => exercise.doneAt)
          .length,
        targetsHit: workout.exercises.filter(hitTarget).length,
      })),
      next: rows.length > pageSize ? page[page.length - 1].id : null,
    };
  }

  async find(userId: string, id: string): Promise<WorkoutDetail> {
    const workout = await this.history.find(userId, id);
    // Another account's workout looks exactly like a missing one.
    if (!workout) throw new NotFoundException('Workout not found.');
    const sections = new Map<number, WorkoutDetail['sections'][number]>();
    for (const exercise of workout.exercises) {
      const section = sections.get(exercise.sectionPosition) ?? {
        name: exercise.sectionName,
        items: [],
      };
      sections.set(exercise.sectionPosition, section);
      section.items.push({
        id: exercise.id,
        nameSnapshot: exercise.nameSnapshot,
        muscleSnapshot: muscles(exercise.muscleSnapshot),
        loggingMethod: exercise.loggingMethod,
        targetSnapshot: (exercise.targetSnapshot as { dose?: unknown }).dose,
        doneAt: exercise.doneAt,
        sets: exercise.sets.map((set) => ({
          id: set.id,
          position: set.position,
          actualReps: set.actualReps,
          actualWeightKg: set.actualWeightKg?.toString() ?? null,
          doneAt: set.doneAt,
        })),
      });
    }
    return {
      id: workout.id,
      focus: workout.sourceDay.focus,
      location: workout.location,
      startedAt: workout.startedAt,
      timeZone: workout.timeZone,
      durationSeconds: workout.durationSeconds,
      sections: [...sections.values()],
    };
  }
}
