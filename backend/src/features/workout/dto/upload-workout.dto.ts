import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsIn,
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsObject,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import {
  Location,
  LoggingMethod,
  MuscleRole,
  TargetType,
} from '../../../generated/prisma/client';

const weight = /^(?:0|[1-9]\d{0,4})(?:\.\d{1,2})?$/;
const utc = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
// Null is meaningful in this payload, so an omitted field is still rejected.
const NotNull = () => ValidateIf((_, value) => value !== null);

export class WorkoutSetDto {
  @IsUUID() id: string;
  @IsInt() @Min(1) @Max(30) position: number;
  @NotNull() @IsInt() @Min(1) @Max(1000) targetReps: number | null;
  @NotNull() @Matches(weight) targetWeightKg: string | null;
  @NotNull() @IsInt() @Min(1) @Max(1000) actualReps: number | null;
  @NotNull() @Matches(weight) actualWeightKg: string | null;
  @NotNull() @Matches(utc) @IsISO8601({ strict: true }) doneAt: string | null;
}

export class MuscleTargetDto {
  @IsEnum(MuscleRole) role: MuscleRole;
  @IsString() @MaxLength(100) muscle: string;
  @IsString() @MaxLength(100) part: string;
}

export class WorkoutExerciseDto {
  @IsUUID() id: string;
  @IsUUID() sourcePlanItemId: string;
  @IsUUID() exerciseId: string;
  @IsString() @IsNotEmpty() @MaxLength(200) nameSnapshot: string;
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => MuscleTargetDto)
  muscleSnapshot: MuscleTargetDto[];
  @IsIn(['WARMUP', 'MAIN', 'COOLDOWN']) sectionName: string;
  @IsInt() @Min(1) @Max(20) sectionPosition: number;
  @IsInt() @Min(1) @Max(60) position: number;
  @NotNull() @IsEnum(TargetType) targetType: TargetType | null;
  @NotNull() @IsUUID() trackStageId: string | null;
  @NotNull() @IsUUID() progressionTargetId: string | null;
  @NotNull() @IsObject() targetSnapshot: Record<string, unknown> | null;
  @IsEnum(LoggingMethod) loggingMethod: LoggingMethod;
  @NotNull() @Matches(utc) @IsISO8601({ strict: true }) doneAt: string | null;
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => WorkoutSetDto)
  sets: WorkoutSetDto[];
}

export class UploadWorkoutDto {
  @IsUUID('4') id: string;
  @IsUUID() planId: string;
  @IsUUID() sourceDayId: string;
  @IsEnum(Location) location: Location;
  @Matches(utc) @IsISO8601({ strict: true }) startedAt: string;
  @Matches(utc) @IsISO8601({ strict: true }) endedAt: string;
  @IsInt() @Min(0) @Max(2147483647) durationSeconds: number;
  @IsString() @IsNotEmpty() @MaxLength(100) timeZone: string;
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(60)
  @ValidateNested({ each: true })
  @Type(() => WorkoutExerciseDto)
  exercises: WorkoutExerciseDto[];
}
