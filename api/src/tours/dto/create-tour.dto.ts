import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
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

  /** Saldo con la agencia en COP para todo el grupo; 0 = pagado al 100%. */
  @IsOptional()
  @IsInt()
  @Min(0)
  balanceDue?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  paymentDue?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  contactName?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  contactPhone?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  contactNote?: string | null;

  /** En PATCH, si se envía, reemplaza la lista de pendientes. */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tasks?: string[];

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
