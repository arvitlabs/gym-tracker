import { IsEnum, IsInt, IsUUID, Max, Min, ValidateIf } from 'class-validator';
import { Weekday } from '../../../generated/prisma/client';

export class SwapDaysDto {
  @IsUUID('4') requestId: string;
  @IsUUID() planId: string;
  @IsInt() @Min(1) @Max(2147483646) version: number;
  @IsEnum(Weekday) from: Weekday;
  @IsEnum(Weekday) to: Weekday;
  @IsUUID() dayId: string;
  // A rest day must be explicitly asserted by the client.
  @ValidateIf((_, value) => value !== null)
  @IsUUID()
  targetDayId: string | null;
}
