import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { DATE_ONLY } from '../../common/validators.js';
import { CreateDayActivityDto } from './create-day-activity.dto.js';

export class CreateItineraryDayDto {
  @Matches(DATE_ONLY, { message: 'dayDate debe tener formato YYYY-MM-DD' })
  dayDate: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  title?: string | null;

  @IsOptional()
  @IsBoolean()
  isRestDay?: boolean;

  /** En PATCH, si se envía, reemplaza la lista. */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  notes?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDayActivityDto)
  activities?: CreateDayActivityDto[];
}
