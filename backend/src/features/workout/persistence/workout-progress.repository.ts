import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.module';

@Injectable()
export class WorkoutProgressRepository {
  constructor(private readonly db: DatabaseService) {}

  /** Dates on which at least half of a workout's main exercises have activity. */
  async days(userId: string, from: string, before: string) {
    const rows = await this.db.$queryRaw<{ day: string }[]>`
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
      SELECT DISTINCT to_char(a.day, 'YYYY-MM-DD') AS day
      FROM (
        SELECT "workoutId", day, count(*) AS active
        FROM activity GROUP BY "workoutId", day
      ) a
      WHERE a.active * 2 >= (
        SELECT count(*) FROM "WorkoutExercise" e
        WHERE e."workoutId" = a."workoutId" AND e."sectionName" = 'MAIN'
      )
      ORDER BY day`;
    return rows.map((row) => row.day);
  }

  /** Training days of the active plan, whatever the phone's clock says. */
  async currentTrainingDays(userId: string) {
    const plan = await this.db.plan.findFirst({
      where: { userId, status: 'ACTIVE' },
      select: { template: { select: { trainingDays: true } } },
    });
    return plan?.template.trainingDays ?? null;
  }

  /** Training days of the plan that was active just before a local midnight. */
  async trainingDaysBefore(userId: string, end: string, timeZone: string) {
    const [plan] = await this.db.$queryRaw<{ trainingDays: number }[]>`
      SELECT t."trainingDays"
      FROM "Plan" p JOIN "PlanTemplate" t ON t.id = p."templateId"
      WHERE p."userId" = ${userId}::uuid
        AND p."activatedAt" < (${end}::date::timestamp AT TIME ZONE ${timeZone})
        AND (p."archivedAt" IS NULL
          OR p."archivedAt" >= (${end}::date::timestamp AT TIME ZONE ${timeZone}))
      ORDER BY p."activatedAt" DESC LIMIT 1`;
    return plan?.trainingDays ?? null;
  }

  finished(userId: string, day: string, next: string, timeZone: string) {
    return this.db.$queryRaw<{ id: string; sourceDayId: string }[]>`
      SELECT id, "sourceDayId" FROM "Workout"
      WHERE "userId" = ${userId}::uuid
        AND "endedAt" >= (${day}::date::timestamp AT TIME ZONE ${timeZone})
        AND "endedAt" < (${next}::date::timestamp AT TIME ZONE ${timeZone})
      ORDER BY "endedAt" DESC, id`;
  }
}
