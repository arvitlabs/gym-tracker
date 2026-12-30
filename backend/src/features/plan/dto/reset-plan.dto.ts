import { IsInt, IsUUID, Min } from 'class-validator';

export class ResetPlanDto {
  @IsUUID() planId: string;
  @IsInt() @Min(1) version: number;
}
