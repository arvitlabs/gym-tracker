import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsUUID,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class TargetSetDto {
  @IsInt() @Min(1) @Max(1000) reps: number;
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999.99)
  weightKg: number | null;
}
export class ExerciseTargetDto {
  @IsUUID('4') id: string;
  @IsInt() @Min(1) @Max(1000) sessionsToStay: number;
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => TargetSetDto)
  sets: TargetSetDto[];
}
export class SaveProgressionDto {
  @IsUUID() exerciseId: string;
  @IsInt() @Min(0) @Max(2147483646) version: number;
  @IsUUID('4') currentTargetId: string;
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => ExerciseTargetDto)
  targets: ExerciseTargetDto[];
}
export class AdvanceExerciseDto {
  @IsUUID() trackId: string;
  @IsInt() @Min(1) position: number;
}
