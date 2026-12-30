import { BadRequestException, Injectable } from '@nestjs/common';
import type { WorkoutHistoryPage } from './dto/workout-history.dto';
import { hitTarget } from './helpers/workout-results';
import { WorkoutHistoryRepository } from './persistence/workout-history.repository';

const pageSize = 20;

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
}
