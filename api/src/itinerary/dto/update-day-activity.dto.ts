import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateDayActivityDto } from './create-day-activity.dto.js';

export class UpdateDayActivityDto extends PartialType(CreateDayActivityDto) {
  /** Marcar o desmarcar como hecha. */
  @IsOptional()
  @IsBoolean()
  completed?: boolean;
}
