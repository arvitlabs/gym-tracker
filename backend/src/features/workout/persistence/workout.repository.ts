import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { DatabaseService } from '../../../infrastructure/database/database.module';
import type {
  UploadWorkoutDto,
  WorkoutExerciseDto,
} from '../dto/upload-workout.dto';
import {
  activityDate,
  earnsCredit,
  snapshotTargets,
  type TargetSet,
} from '../helpers/workout-rules';

type Client = Prisma.TransactionClient;
type Target = { id: string; progressId: string };

@Injectable()
export class WorkoutRepository {
  constructor(private readonly db: DatabaseService) {}

  async ingest(userId: string, workout: UploadWorkoutDto, payloadHash: string) {
    try {
      return await this.db.$transaction(async (tx) => {
        // Uploads and progression edits take the same account lock.
        await tx.$queryRaw`SELECT id FROM "User" WHERE id=${userId}::uuid FOR UPDATE`;
        const existing = await tx.workout.findUnique({
          where: { id: workout.id },
          select: { userId: true, payloadHash: true, receivedAt: true },
        });
        if (existing)
          return existing.userId === userId &&
            existing.payloadHash === payloadHash
            ? { id: workout.id, receivedAt: existing.receivedAt }
            : 'conflict';
        if (!(await this.matchesPlan(tx, userId, workout))) return 'invalid';
        const targets = await this.savedTargets(tx, userId, workout.exercises);
        if (!targets) return 'invalid';

        const credits = new Map<string, string>();
        for (const exercise of workout.exercises) {
          if (!earnsCredit(exercise)) continue;
          const target =
            targets.get(exercise.id) ??
            (await this.resolveTarget(tx, userId, exercise));
          if (!target) continue;
          targets.set(exercise.id, target);
          if (!credits.has(target.progressId))
            credits.set(target.progressId, target.id);
        }

        const { receivedAt } = await tx.workout.create({
          data: {
            id: workout.id,
            userId,
            planId: workout.planId,
            sourceDayId: workout.sourceDayId,
            location: workout.location,
            startedAt: workout.startedAt,
            endedAt: workout.endedAt,
            durationSeconds: workout.durationSeconds,
            timeZone: workout.timeZone,
            payloadHash,
          },
          select: { receivedAt: true },
        });
        await tx.workoutExercise.createMany({
          data: workout.exercises.map((exercise) => ({
            id: exercise.id,
            workoutId: workout.id,
            exerciseId: exercise.exerciseId,
            sourcePlanItemId: exercise.sourcePlanItemId,
            nameSnapshot: exercise.nameSnapshot,
            muscleSnapshot: exercise.muscleSnapshot.map((target) => ({
              role: target.role,
              muscle: target.muscle,
              part: target.part,
            })),
            sectionName: exercise.sectionName,
            sectionPosition: exercise.sectionPosition,
            position: exercise.position,
            loggingMethod: exercise.loggingMethod,
            stageId: targets.get(exercise.id)?.id ?? null,
            trackStageId: exercise.trackStageId,
            targetSnapshot: {
              targetType: exercise.targetType,
              dose: exercise.targetSnapshot as Prisma.InputJsonObject | null,
            },
            doneAt: exercise.doneAt,
            activityDate: activityDate(exercise.doneAt, workout.timeZone),
          })),
        });
        await tx.workoutSet.createMany({
          data: workout.exercises.flatMap((exercise) =>
            exercise.sets.map((set) => ({
              id: set.id,
              workoutExerciseId: exercise.id,
              position: set.position,
              targetReps: set.targetReps,
              targetWeightKg: set.targetWeightKg,
              actualReps: set.actualReps,
              actualWeightKg: set.actualWeightKg,
              doneAt: set.doneAt,
              activityDate: activityDate(set.doneAt, workout.timeZone),
            })),
          ),
        });
        await tx.exerciseSessionCredit.createMany({
          data: [...credits].map(([progressId, stageId]) => ({
            workoutId: workout.id,
            progressId,
            stageId,
            creditedAt: workout.endedAt,
          })),
        });
        return { id: workout.id, receivedAt };
      });
    } catch (error) {
      // An ID already used by another record rolls back the whole workout.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      )
        return 'conflict';
      throw error;
    }
  }

  // Compare with the day the workout came from, never with current selections.
  private async matchesPlan(
    tx: Client,
    userId: string,
    workout: UploadWorkoutDto,
  ) {
    const day = await tx.planDay.findFirst({
      where: {
        id: workout.sourceDayId,
        planId: workout.planId,
        plan: { userId, template: { location: workout.location } },
      },
      select: { templateDayId: true },
    });
    if (!day?.templateDayId) return false;
    const items = await tx.planItem.findMany({
      where: {
        dayId: day.templateDayId,
        type: { not: 'CUE' },
        showIfFlagId: null,
      },
      select: {
        id: true,
        exerciseId: true,
        musclePartId: true,
        section: { select: { name: true } },
      },
    });
    const stageIds = workout.exercises.flatMap((e) => e.trackStageId ?? []);
    const stages = await tx.trackStage.findMany({
      where: { id: { in: stageIds } },
      select: {
        id: true,
        exerciseId: true,
        track: { select: { musclePartId: true, location: true } },
      },
    });
    // Untouched exercises must be present for workout-day calculations.
    if (items.length !== workout.exercises.length) return false;
    return workout.exercises.every((exercise) => {
      const item = items.find((i) => i.id === exercise.sourcePlanItemId);
      if (!item || item.section.name !== exercise.sectionName) return false;
      if (!item.musclePartId)
        return (
          exercise.trackStageId === null &&
          item.exerciseId === exercise.exerciseId
        );
      const stage = stages.find((s) => s.id === exercise.trackStageId);
      return (
        stage?.exerciseId === exercise.exerciseId &&
        stage.track.musclePartId === item.musclePartId &&
        stage.track.location === workout.location
      );
    });
  }

  private async savedTargets(
    tx: Client,
    userId: string,
    exercises: WorkoutExerciseDto[],
  ) {
    const rows = await tx.exerciseStage.findMany({
      where: {
        id: { in: exercises.flatMap((e) => e.progressionTargetId ?? []) },
        progress: { userId },
      },
      select: {
        id: true,
        progressId: true,
        progress: { select: { exerciseId: true } },
      },
    });
    const targets = new Map<string, Target>();
    for (const exercise of exercises) {
      if (!exercise.progressionTargetId) continue;
      const row = rows.find((r) => r.id === exercise.progressionTargetId);
      if (row?.progress.exerciseId !== exercise.exerciseId) return null;
      targets.set(exercise.id, { id: row.id, progressId: row.progressId });
    }
    return targets;
  }

  // An offline Start has no saved target. Match one, or create the first default.
  private async resolveTarget(
    tx: Client,
    userId: string,
    exercise: WorkoutExerciseDto,
  ): Promise<Target | null> {
    const sets = snapshotTargets(exercise);
    if (!sets) return null;
    const { exerciseId } = exercise;
    const saved = await tx.userExerciseProgress.findUnique({
      where: { userId_exerciseId: { userId, exerciseId } },
      select: {
        id: true,
        currentStageId: true,
        stages: {
          orderBy: { position: 'asc' },
          select: {
            id: true,
            targetSets: true,
            targetReps: true,
            targetWeightKg: true,
            targetRows: {
              orderBy: { position: 'asc' },
              select: { reps: true, weightKg: true },
            },
          },
        },
      },
    });
    if (saved) {
      const key = (rows: TargetSet[]) =>
        rows.map((r) => `${r.reps}@${r.weightKg && Number(r.weightKg)}`).join();
      const matches = saved.stages.filter((stage) => {
        const rows = stage.targetRows.length
          ? stage.targetRows
          : Array.from({ length: stage.targetSets }, () => ({
              reps: stage.targetReps,
              weightKg: stage.targetWeightKg,
            }));
        return (
          key(
            rows.map((r) => ({
              reps: r.reps,
              weightKg: r.weightKg?.toString() ?? null,
            })),
          ) === key(sets)
        );
      });
      const match =
        matches.find((stage) => stage.id === saved.currentStageId) ??
        matches[0];
      return match ? { id: match.id, progressId: saved.id } : null;
    }
    const progress = await tx.userExerciseProgress.create({
      data: {
        userId,
        exerciseId,
        stages: {
          create: {
            position: 1,
            targetSets: sets.length,
            targetReps: sets[0].reps,
            targetWeightKg: sets[0].weightKg,
            sessionsToStay: 4,
            targetRows: {
              create: sets.map((set, index) => ({
                position: index + 1,
                ...set,
              })),
            },
          },
        },
      },
      select: { id: true, stages: { select: { id: true } } },
    });
    const target = { id: progress.stages[0].id, progressId: progress.id };
    await tx.userExerciseProgress.update({
      where: { id: progress.id },
      data: { currentStageId: target.id },
    });
    return target;
  }
}
