import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsTimeZone,
  Max,
  Min,
} from 'class-validator';
import { Experience, Goal, Location } from '../../../generated/prisma/client';

export class GeneratePlanDto {
  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01) @Max(999.99) heightCm: number;
  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01) @Max(999.99) weightKg: number;
  @IsInt() @Min(1) @Max(2147483647) age: number;
  @IsIn(['Male', 'Female', 'Prefer not to say']) gender: string;
  @IsEnum(Goal) goal: Goal;
  @IsEnum(Experience) experience: Experience;
  @IsIn(['GYM']) location: Location;
  @IsIn([5]) trainingDays: number;
  @IsOptional() @IsBoolean() deskJob?: boolean;
  @IsArray()
  @ArrayMaxSize(8)
  @IsIn(
    [
      'Neck',
      'Shoulders',
      'Upper back',
      'Lower back',
      'Hips',
      'Knees',
      'Elbows',
      'None',
    ],
    { each: true },
  )
  painAreas: string[];
  @IsArray()
  @ArrayMaxSize(4)
  @IsIn(['Forward head', 'Rounded shoulders', 'Lower-back arch', 'Not sure'], {
    each: true,
  })
  postureConcerns: string[];
  @IsTimeZone() timeZone: string;
}
