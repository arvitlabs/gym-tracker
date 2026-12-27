import { isDeepStrictEqual } from 'node:util';
import { Prisma } from '../../../generated/prisma/client';
import type { ReorderItemsDto } from '../dto/reorder-items.dto';
import type { SwapDaysDto } from '../dto/swap-days.dto';
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.module';

const exercise = {
  select: { id: true, name: true, instructions: true, commonMistakes: true },
};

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
