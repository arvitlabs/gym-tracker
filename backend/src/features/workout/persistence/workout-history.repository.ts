import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.module';

@Injectable()
export class WorkoutHistoryRepository {
  constructor(private readonly db: DatabaseService) {}

  /** Where a page continues, or null when the account has no such workout. */
  position(userId: string, id: string) {
    return this.db.workout.findFirst({
      where: { id, userId },
      select: { id: true, startedAt: true },
    });
  }

  list(
    userId: string,
    after: { id: string; startedAt: Date } | null,
    take: number,
  ) {
    return this.db.workout.findMany({
      where: {
        userId,
        ...(after && {
          OR: [
            { startedAt: { lt: after.startedAt } },
            { startedAt: after.startedAt, id: { lt: after.id } },
          ],
        }),
      },
      orderBy: [{ startedAt: 'desc' }, { id: 'desc' }],
      take,
      select: {
        id: true,
        location: true,
        startedAt: true,
        timeZone: true,
        durationSeconds: true,
        sourceDay: { select: { focus: true } },
        exercises: {
          where: { sectionName: 'MAIN' },
          select: {
            loggingMethod: true,
            targetSnapshot: true,
            doneAt: true,
            sets: {
              orderBy: { position: 'asc' },
              select: { actualReps: true, actualWeightKg: true, doneAt: true },
            },
          },
        },
      },
    });
  }

  find(userId: string, id: string) {
    return this.db.workout.findFirst({
      where: { id, userId },
      select: {
        id: true,
        location: true,
        startedAt: true,
        timeZone: true,
        durationSeconds: true,
        sourceDay: { select: { focus: true } },
        exercises: {
          orderBy: [{ sectionPosition: 'asc' }, { position: 'asc' }],
          select: {
            id: true,
            nameSnapshot: true,
            muscleSnapshot: true,
            sectionName: true,
            sectionPosition: true,
            loggingMethod: true,
            targetSnapshot: true,
            doneAt: true,
            sets: {
              orderBy: { position: 'asc' },
              select: {
                id: true,
                position: true,
                actualReps: true,
                actualWeightKg: true,
                doneAt: true,
              },
            },
          },
        },
      },
    });
  }
}
