import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsTimeZone,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { DATE_ONLY, SLUG } from '../../common/validators.js';

export class TripFactDto {
  @IsString()
  @MaxLength(60)
  label: string;

  @IsString()
  @MaxLength(160)
  value: string;
}

export class CreateTripDto {
  @Matches(SLUG, { message: 'slug solo admite minúsculas, números y guiones' })
  @MaxLength(80)
  slug: string;

  @IsString()
  @MaxLength(120)
  title: string;

  @Matches(DATE_ONLY, { message: 'startDate debe tener formato YYYY-MM-DD' })
  startDate: string;

  @Matches(DATE_ONLY, { message: 'endDate debe tener formato YYYY-MM-DD' })
  endDate: string;

  @IsInt()
  @Min(1)
  @Max(500)
  travelersCount: number;

  @IsOptional()
  @IsTimeZone()
  timezone?: string;

  @IsOptional()
  @IsString()
  paymentNote?: string | null;

  /** Datos rápidos en orden. En PATCH, si se envía, reemplaza la lista. */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TripFactDto)
  facts?: TripFactDto[];
}
