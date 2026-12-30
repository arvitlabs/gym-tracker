import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsInt,
  IsUUID,
  Min,
} from 'class-validator';

export class ReorderItemsDto {
  @IsUUID() planId: string;
  @IsUUID() dayId: string;
  @IsUUID() sectionId: string;
  @IsInt() @Min(1) version: number;
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(100)
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  itemIds: string[];
}
