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
}
