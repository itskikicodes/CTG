import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateTourDto } from './create-tour.dto.js';

export class UpdateTourDto extends PartialType(CreateTourDto) {
  /** Marcar o desmarcar el saldo como pagado. */
  @IsOptional()
  @IsBoolean()
  balancePaid?: boolean;
}
