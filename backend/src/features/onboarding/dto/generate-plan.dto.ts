import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsOptional,
  IsTimeZone,
} from 'class-validator';
import type { Location } from '../../../generated/prisma/client';
import { ProfileDetailsDto } from '../../profile/dto/profile-details.dto';

export class GeneratePlanDto extends ProfileDetailsDto {
  @IsIn(['Male', 'Female', 'Prefer not to say']) gender: string;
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
