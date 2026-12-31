import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.module';
import type { ProfileDetailsDto } from '../dto/profile-details.dto';

@Injectable()
export class ProfileRepository {
  constructor(private readonly db: DatabaseService) {}

  find(userId: string) {
    return this.db.profile.findUnique({
      where: { userId },
      select: {
        heightCm: true,
        weightKg: true,
        age: true,
        goal: true,
        experience: true,
        location: true,
        user: {
          select: {
            plans: {
              where: { status: 'ACTIVE' },
              take: 1,
              select: {
                template: { select: { location: true, trainingDays: true } },
              },
            },
          },
        },
      },
    });
  }

  /** Changes the answers only. Plans, stages and targets stay as they are. */
  async update(userId: string, details: ProfileDetailsDto) {
    const { count } = await this.db.profile.updateMany({
      where: { userId },
      data: {
        heightCm: details.heightCm,
        weightKg: details.weightKg,
        age: details.age,
        goal: details.goal,
        experience: details.experience,
      },
    });
    return count === 1;
  }
}
