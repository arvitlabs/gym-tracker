import { IsEnum, IsInt, IsNumber, Max, Min } from 'class-validator';
import {
  Experience,
  Goal,
  type Location,
} from '../../../generated/prisma/client';

/** The answers a user can change after onboarding. */
export class ProfileDetailsDto {
  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01) @Max(999.99) heightCm: number;
  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01) @Max(999.99) weightKg: number;
  @IsInt() @Min(1) @Max(2147483647) age: number;
  @IsEnum(Goal) goal: Goal;
  @IsEnum(Experience) experience: Experience;
}

export type ProfileView = {
  heightCm: number;
  weightKg: number;
  age: number;
  goal: Goal;
  experience: Experience;
  location: Location;
  plan: { location: Location; trainingDays: number } | null;
};
