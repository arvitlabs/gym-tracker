import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.module';
import type { Prisma } from '../../../generated/prisma/client';
import type {
  SaveProgressionDto,
  AdvanceExerciseDto,
} from '../dto/exercise-progression.dto';

type Client = Prisma.TransactionClient;

@Injectable()
export class ExerciseProgressionRepository {
  constructor(private readonly db: DatabaseService) {}

  async context(userId: string, itemId: string, db: Client = this.db) {
    const plan = await db.plan.findFirst({
      where: { userId, status: 'ACTIVE' },
      select: {
        id: true,
        templateId: true,
        template: { select: { location: true } },
      },
    });
    if (!plan) return null;
    const item = await db.planItem.findFirst({
      where: {
        id: itemId,
        showIfFlagId: null,
        type: { not: 'CUE' },
        section: { day: { personalDays: { some: { planId: plan.id } } } },
      },
      select: {
        exerciseId: true,
        musclePartId: true,
        dose: true,
        exercise: { select: { id: true, name: true, targetType: true } },
      },
    });
    if (!item) return null;
    const track = item.musclePartId
      ? await db.track.findUnique({
          where: {
            musclePartId_location: {
              musclePartId: item.musclePartId,
              location: plan.template.location,
            },
          },
          select: {
            id: true,
            musclePart: { select: { name: true } },
            stages: {
              orderBy: { position: 'asc' },
              select: {
                id: true,
                position: true,
                sets: true,
                repMin: true,
                repMax: true,
                timeSec: true,
                restSec: true,
                effortNote: true,
                moveOnRule: true,
                notes: true,
                exercise: {
                  select: { id: true, name: true, targetType: true },
                },
              },
            },
          },
        })
      : null;
    const state = track
      ? await db.userTrackState.findUnique({
          where: { userId_trackId: { userId, trackId: track.id } },
          select: { stagePosition: true },
        })
      : null;
    const position = state?.stagePosition ?? 1;
    const stage = track?.stages.find((entry) => entry.position === position);
    const exercise = stage?.exercise ?? item.exercise;
    if (!exercise) return null;
    const dose = item.dose as {
      sets?: number;
      reps?: number;
      repMin?: number;
    } | null;
    return {
      planId: plan.id,
      exercise,
      track,
      position,
      defaultSets: stage?.sets ?? dose?.sets ?? 3,
      defaultReps: stage?.repMin ?? dose?.reps ?? dose?.repMin ?? 10,
    };
  }

  saved(userId: string, exerciseId: string, db: Client = this.db) {
    return db.userExerciseProgress.findUnique({
      where: { userId_exerciseId: { userId, exerciseId } },
      select: {
        version: true,
        currentStageId: true,
        stages: {
          orderBy: { position: 'asc' },
          select: {
            id: true,
            position: true,
            targetSets: true,
            targetReps: true,
            targetWeightKg: true,
            sessionsToStay: true,
            targetRows: {
              orderBy: { position: 'asc' },
              select: { reps: true, weightKg: true },
            },
            _count: { select: { credits: true } },
          },
        },
      },
    });
  }

  async save(userId: string, itemId: string, request: SaveProgressionDto) {
    return this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "User" WHERE id=${userId}::uuid FOR UPDATE`;
      const context = await this.context(userId, itemId, tx);
      if (!context) return 'missing';
      if (context.exercise.id !== request.exerciseId) return 'conflict';
      if (
        !['WEIGHT_REPS', 'REPS', 'REPS_PER_SIDE'].includes(
          context.exercise.targetType ?? '',
        )
      )
        return 'invalid';
      const saved = await this.saved(userId, request.exerciseId, tx);
      if ((saved?.version ?? 0) !== request.version) return 'conflict';
      const ids = request.targets.map((target) => target.id);
      if (
        new Set(ids).size !== ids.length ||
        !ids.includes(request.currentTargetId)
      )
        return 'invalid';
      // Existing targets retain their identity and order for workout references.
      if (
        saved?.stages.some(
          (target, index) => request.targets[index]?.id !== target.id,
        )
      )
        return 'conflict';
      const foreign = await tx.exerciseStage.count({
        where: {
          id: { in: ids },
          progress: { NOT: { userId, exerciseId: request.exerciseId } },
        },
      });
      if (foreign) return 'conflict';
      const progress = await tx.userExerciseProgress.upsert({
        where: {
          userId_exerciseId: { userId, exerciseId: request.exerciseId },
        },
        create: { userId, exerciseId: request.exerciseId },
        update: { version: { increment: 1 } },
        select: { id: true },
      });
      for (const [index, target] of request.targets.entries()) {
        const data = {
          position: index + 1,
          targetSets: target.sets.length,
          targetReps: target.sets[0].reps,
          targetWeightKg: target.sets[0].weightKg ?? null,
          sessionsToStay: target.sessionsToStay,
        };
        if (saved?.stages.some((stage) => stage.id === target.id)) {
          await tx.exerciseStage.update({
            where: {
              id_progressId: { id: target.id, progressId: progress.id },
            },
            data,
          });
        } else {
          await tx.exerciseStage.create({
            data: { id: target.id, progressId: progress.id, ...data },
          });
        }
        await tx.exerciseTargetSet.deleteMany({
          where: { stageId: target.id },
        });
        await tx.exerciseTargetSet.createMany({
          data: target.sets.map((set, i) => ({
            stageId: target.id,
            position: i + 1,
            reps: set.reps,
            weightKg: set.weightKg ?? null,
          })),
        });
      }
      await tx.userExerciseProgress.update({
        where: { id: progress.id },
        data: { currentStageId: request.currentTargetId },
      });
      return 'applied';
    });
  }

  async advance(userId: string, itemId: string, request: AdvanceExerciseDto) {
    return this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "User" WHERE id=${userId}::uuid FOR UPDATE`;
      const context = await this.context(userId, itemId, tx);
      if (!context) return 'missing';
      if (
        context.track?.id !== request.trackId ||
        context.position !== request.position ||
        !context.track.stages.some(
          (stage) => stage.position === request.position + 1,
        )
      )
        return 'conflict';
      const next = context.track.stages.find(
        (stage) => stage.position === request.position + 1,
      )!;
      await tx.userTrackState.upsert({
        where: { userId_trackId: { userId, trackId: request.trackId } },
        create: {
          userId,
          trackId: request.trackId,
          stagePosition: next.position,
        },
        update: {
          stagePosition: next.position,
          ...(next.exercise.id !== context.exercise.id
            ? { workingWeightKg: null }
            : {}),
        },
      });
      return 'applied';
    });
  }
}
