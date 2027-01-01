import { isDeepStrictEqual } from 'node:util';
import { Prisma } from '../../../generated/prisma/client';
import type { ResetPlanDto } from '../dto/reset-plan.dto';
import type { ReorderItemsDto } from '../dto/reorder-items.dto';
import type { SwapDaysDto } from '../dto/swap-days.dto';
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.module';

const exercise = {
  select: {
    media: {
      orderBy: [{ purpose: 'asc' }, { position: 'asc' }],
      select: {
        purpose: true,
        format: true,
        url: true,
        posterUrl: true,
        source: true,
        credit: true,
        creditUrl: true,
        note: true,
      },
    },
    id: true,
    name: true,
    instructions: true,
    commonMistakes: true,
    targetType: true,
    muscleParts: {
      select: {
        role: true,
        musclePart: {
          select: { name: true, muscle: { select: { name: true } } },
        },
      },
    },
  },
} satisfies Prisma.ExerciseDefaultArgs;

@Injectable()
export class ActivePlanRepository {
  constructor(private readonly db: DatabaseService) {}

  active(userId: string) {
    return this.db.plan.findFirst({
      where: { userId, status: 'ACTIVE' },
      select: {
        id: true,
        itemOrders: { select: { itemId: true, position: true } },
        version: true,
        templateId: true,
        template: { select: { location: true } },
        days: {
          orderBy: { position: 'asc' },
          select: {
            id: true,
            position: true,
            weekday: true,
            focus: true,
            templateDay: {
              select: {
                templateId: true,
                sections: {
                  orderBy: { position: 'asc' },
                  select: {
                    id: true,
                    name: true,
                    items: {
                      where: { showIfFlagId: null },
                      orderBy: { position: 'asc' },
                      select: {
                        id: true,
                        type: true,
                        dose: true,
                        cueText: true,
                        musclePartId: true,
                        exercise,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  progress(userId: string, location: 'GYM' | 'HOME') {
    return this.db.userTrackState.findMany({
      where: { userId, stage: { track: { location } } },
      select: {
        workingWeightKg: true,
        stage: {
          select: {
            id: true,
            track: { select: { musclePartId: true } },
            position: true,
            sets: true,
            repMin: true,
            repMax: true,
            timeSec: true,
            restSec: true,
            effortNote: true,
            notes: true,
            exercise,
          },
        },
      },
    });
  }

  exerciseTargets(userId: string) {
    return this.db.userExerciseProgress.findMany({
      where: { userId, currentStageId: { not: null } },
      select: {
        exerciseId: true,
        currentStage: {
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
  }

  async reset(userId: string, request: ResetPlanDto) {
    return this.db.$transaction(async (tx) => {
      // Plan generation takes the same account lock.
      await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId}::uuid FOR UPDATE`;
      const [locked] = await tx.$queryRaw<
        { status: string; version: number }[]
      >`
        SELECT status, version FROM "Plan"
        WHERE id = ${request.planId}::uuid AND "userId" = ${userId}::uuid FOR UPDATE`;
      if (!locked) return 'missing';
      if (locked.status !== 'ACTIVE' || locked.version !== request.version)
        return 'conflict';
      const plan = await tx.plan.findUniqueOrThrow({
        where: { id: request.planId },
        select: {
          templateId: true,
          template: {
            select: {
              days: {
                orderBy: { position: 'asc' },
                select: {
                  id: true,
                  position: true,
                  weekday: true,
                  groups: {
                    orderBy: { position: 'asc' },
                    select: { focus: true },
                  },
                },
              },
            },
          },
        },
      });
      if (
        !plan.template.days.length ||
        plan.template.days.some((day) => !day.weekday || !day.groups.length)
      )
        return 'conflict';
      const activatedAt = new Date();
      await tx.plan.update({
        where: { id: request.planId },
        data: { status: 'ARCHIVED', archivedAt: activatedAt },
      });
      await tx.plan.create({
        data: {
          userId,
          templateId: plan.templateId,
          activatedAt,
          days: {
            create: plan.template.days.map((day) => ({
              templateDayId: day.id,
              weekday: day.weekday,
              position: day.position,
              focus: day.groups.map((group) => group.focus).join(' + '),
            })),
          },
        },
      });
      return 'applied';
    });
  }

  async reorder(userId: string, request: ReorderItemsDto) {
    return this.db.$transaction(async (tx) => {
      const [plan] = await tx.$queryRaw<{ status: string; version: number }[]>`
        SELECT status, version FROM "Plan"
        WHERE id=${request.planId}::uuid AND "userId"=${userId}::uuid FOR UPDATE`;
      if (!plan) return 'missing';
      if (plan.status !== 'ACTIVE' || plan.version !== request.version)
        return 'conflict';
      const day = await tx.planDay.findFirst({
        where: { id: request.dayId, planId: request.planId },
        select: { templateDayId: true },
      });
      const items = await tx.planItem.findMany({
        where: {
          sectionId: request.sectionId,
          dayId: day?.templateDayId ?? undefined,
          type: { not: 'CUE' },
          showIfFlagId: null,
        },
        select: { id: true },
      });
      if (
        !day?.templateDayId ||
        items.length !== request.itemIds.length ||
        items.some((item) => !request.itemIds.includes(item.id))
      )
        return 'conflict';
      await tx.planItemOrder.deleteMany({
        where: { planId: request.planId, itemId: { in: request.itemIds } },
      });
      await tx.planItemOrder.createMany({
        data: request.itemIds.map((itemId, position) => ({
          planId: request.planId,
          itemId,
          position,
        })),
      });
      await tx.plan.update({
        where: { id: request.planId },
        data: { version: { increment: 1 } },
      });
      return 'applied';
    });
  }

  async swap(userId: string, request: SwapDaysDto) {
    const { requestId, planId, version, from, to, dayId, targetDayId } =
      request;
    const payload = { version, from, to, dayId, targetDayId };
    try {
      return await this.db.$transaction(async (tx) => {
        // Serialize writers per owned plan. A waiting retry sees the first receipt.
        const [plan] = await tx.$queryRaw<
          { status: string; version: number }[]
        >`
          SELECT status, version FROM "Plan"
          WHERE id=${planId}::uuid AND "userId"=${userId}::uuid FOR UPDATE`;
        if (!plan) return 'missing';
        const receipt = await tx.planDaySwapRequest.findUnique({
          where: { id: requestId },
          select: { planId: true, payload: true },
        });
        if (receipt)
          return receipt.planId === planId &&
            isDeepStrictEqual(receipt.payload, payload)
            ? 'applied'
            : 'conflict';
        if (plan.status !== 'ACTIVE' || plan.version !== version)
          return 'conflict';

        const days = await tx.planDay.findMany({
          where: { planId, weekday: { in: [from, to] } },
          select: { id: true, weekday: true },
        });
        const assigned = (weekday: string) =>
          days.find((d) => d.weekday === weekday)?.id ?? null;
        if (assigned(from) !== dayId || assigned(to) !== targetDayId)
          return 'conflict';

        // The unique weekday index is immediate. Park one side until its slot is free.
        const move = (id: string, weekday: SwapDaysDto['to'] | null) =>
          tx.planDay.update({
            where: { id_planId: { id, planId } },
            data: { weekday },
            select: { id: true },
          });
        if (targetDayId) {
          await move(dayId, null);
          await move(targetDayId, from);
        }
        await move(dayId, to);
        await tx.plan.update({
          where: { id: planId },
          data: { version: { increment: 1 } },
        });
        await tx.planDaySwapRequest.create({
          data: { id: requestId, planId, payload },
        });
        return 'applied';
      });
    } catch (err) {
      // A receipt ID reused on another plan must roll back the whole operation.
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      )
        return 'conflict';
      throw err;
    }
  }
}
