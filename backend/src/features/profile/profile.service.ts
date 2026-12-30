import { Injectable, NotFoundException } from '@nestjs/common';
import type { ProfileDetailsDto, ProfileView } from './dto/profile-details.dto';
import { ProfileRepository } from './persistence/profile.repository';

@Injectable()
export class ProfileService {
  constructor(private readonly profiles: ProfileRepository) {}

  async read(userId: string): Promise<ProfileView> {
    const profile = await this.profiles.find(userId);
    if (!profile) throw new NotFoundException('Finish setting up your plan.');
    return {
      heightCm: profile.heightCm.toNumber(),
      weightKg: profile.weightKg.toNumber(),
      age: profile.age,
      goal: profile.goal,
      experience: profile.experience,
      location: profile.location,
      plan: profile.user.plans[0]?.template ?? null,
    };
  }

  async update(userId: string, details: ProfileDetailsDto) {
    if (!(await this.profiles.update(userId, details)))
      throw new NotFoundException('Finish setting up your plan.');
    return this.read(userId);
  }
}
