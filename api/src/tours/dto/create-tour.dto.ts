import { Type } from 'class-transformer';
import {
  IsArray,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class TourDetailDto {
  /** "Horario", "Encuentro", "Zarpe"… */
  @IsString()
  @MaxLength(60)
  label: string;

  @IsString()
  @MinLength(1)
  value: string;
}

export class CreateTourDto {
  @IsOptional()
  @IsUUID()
  agencyId?: string | null;

  @IsString()
  @MaxLength(120)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  paymentDue?: string | null;

  @IsOptional()
  @IsString()
  directions?: string | null;

  /** En PATCH, si se envía, reemplaza la lista. */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TourDetailDto)
  details?: TourDetailDto[];

  /** En PATCH, si se envía, reemplaza la lista. */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  inclusions?: string[];
}
