import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.module';

@Injectable()
export class WorkoutProgressRepository {
  constructor(private readonly db: DatabaseService) {}

  /**
   * Dates on which at least half of a workout's main exercises have activity,
   * with the plan day of that workout.
   */
  countedDays(userId: string, from: string, before: string) {
    return this.db.$queryRaw<{ day: string; sourceDayId: string }[]>`
      WITH activity AS (
        SELECT e."workoutId", e.id, s."activityDate" AS day
        FROM "Workout" w
        JOIN "WorkoutExercise" e ON e."workoutId" = w.id
        JOIN "WorkoutSet" s ON s."workoutExerciseId" = e.id
        WHERE w."userId" = ${userId}::uuid AND e."sectionName" = 'MAIN'
          AND s."doneAt" IS NOT NULL
          AND s."activityDate" >= ${from}::date AND s."activityDate" < ${before}::date
        UNION
        SELECT e."workoutId", e.id, e."activityDate"
        FROM "Workout" w
        JOIN "WorkoutExercise" e ON e."workoutId" = w.id
        WHERE w."userId" = ${userId}::uuid AND e."sectionName" = 'MAIN'
          AND e."loggingMethod" = 'DONE_ONLY'
          AND e."activityDate" >= ${from}::date AND e."activityDate" < ${before}::date
      )
      SELECT DISTINCT to_char(a.day, 'YYYY-MM-DD') AS day, w."sourceDayId"
      FROM (
        SELECT "workoutId", day, count(*) AS active
        FROM activity GROUP BY "workoutId", day
      ) a
      JOIN "Workout" w ON w.id = a."workoutId"
      WHERE a.active * 2 >= (
        SELECT count(*) FROM "WorkoutExercise" e
        WHERE e."workoutId" = a."workoutId" AND e."sectionName" = 'MAIN'
      )
      ORDER BY day, w."sourceDayId"`;
  }

  /** Training days of the active plan, whatever the phone's clock says. */
  async currentTrainingDays(userId: string) {
    const plan = await this.db.plan.findFirst({
      where: { userId, status: 'ACTIVE' },
      select: { template: { select: { trainingDays: true } } },
    });
    return plan?.template.trainingDays ?? null;
  }

  /** Training days of the plan that was active just before a moment. */
  async trainingDaysBefore(userId: string, end: Date) {
    const plan = await this.db.plan.findFirst({
      where: {
        userId,
        activatedAt: { lt: end },
        OR: [{ archivedAt: null }, { archivedAt: { gte: end } }],
      },
      orderBy: { activatedAt: 'desc' },
      select: { template: { select: { trainingDays: true } } },
    });
    return plan?.template.trainingDays ?? null;
  }

  finished(userId: string, from: Date, before: Date) {
    return this.db.workout.findMany({
      where: { userId, endedAt: { gte: from, lt: before } },
      orderBy: [{ endedAt: 'desc' }, { id: 'asc' }],
      select: { id: true, sourceDayId: true },
    });
  }
}
