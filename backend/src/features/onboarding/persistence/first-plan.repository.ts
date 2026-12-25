import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.module';
import { GeneratePlanDto } from '../dto/generate-plan.dto';

@Injectable()
export class FirstPlanRepository {
  constructor(private readonly db: DatabaseService) {}

  async generate(userId: string, profile: GeneratePlanDto) {
    return this.db.$transaction(async (tx) => {
      // Serialize generation per account, including retries after a lost response.
      await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId}::uuid FOR UPDATE`;
      const existing = await tx.plan.findFirst({
        where: { userId, status: 'ACTIVE' },
        select: { id: true },
      });
      if (existing) return existing;
      const template = await tx.planTemplate.findFirst({
        where: {
          key: 'PLAN_5DAY',
          location: profile.location,
          trainingDays: profile.trainingDays,
          isPublished: true,
        },
        orderBy: { version: 'desc' },
        include: {
          days: {
            orderBy: { position: 'asc' },
            include: {
              groups: { orderBy: { position: 'asc' } },
              sections: {
                select: {
                  items: {
                    where: { type: 'SLOT', showIfFlagId: null },
                    select: { musclePartId: true },
                  },
                },
              },
            },
          },
        },
      });
      if (
        !template ||
        template.days.length !== profile.trainingDays ||
        template.days.some(
          (day) =>
            !day.weekday ||
            !day.groups.length ||
            !day.sections.some((section) => section.items.length),
        )
      )
        throw new ConflictException('The five-day gym plan is unavailable.');
      const parts = new Set<string>();
      for (const day of template.days)
        for (const section of day.sections)
          for (const item of section.items)
            if (item.musclePartId) parts.add(item.musclePartId);
      const tracks = await tx.track.findMany({
        where: {
          location: profile.location,
          musclePartId: { in: [...parts] },
          stages: { some: { position: 1 } },
        },
        select: { id: true },
      });
      if (tracks.length !== parts.size)
        throw new ConflictException(
          'The plan has an incomplete exercise track.',
        );
      await tx.profile.upsert({
        where: { userId },
        create: { userId, ...profile },
        update: profile,
      });
      await tx.userTrackState.createMany({
        data: tracks.map((track) => ({ userId, trackId: track.id })),
        skipDuplicates: true,
      });
      return tx.plan.create({
        data: {
          userId,
          templateId: template.id,
          days: {
            create: template.days.map((day) => ({
              templateDayId: day.id,
              weekday: day.weekday,
              position: day.position,
              focus: day.groups.map((g) => g.focus).join(' + '),
            })),
          },
        },
        select: { id: true },
      });
    });
  }

  async result(userId: string) {
    const plan = await this.db.plan.findFirst({
      where: { userId, status: 'ACTIVE' },
      select: {
        id: true,
        days: {
          orderBy: { position: 'asc' },
          select: {
            position: true,
            weekday: true,
            focus: true,
            templateDay: {
              select: {
                sections: {
                  where: { name: 'MAIN' },
                  select: {
                    items: {
                      where: { showIfFlagId: null, type: { not: 'CUE' } },
                      select: { id: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
    if (!plan) throw new NotFoundException('No active plan.');
    return {
      id: plan.id,
      days: plan.days.map((day) => ({
        position: day.position,
        weekday: day.weekday,
        focus: day.focus,
        exerciseCount:
          day.templateDay?.sections.flatMap((s) => s.items).length ?? 0,
      })),
    };
  }
}
