import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { AgencyTone } from '../../common/enums.js';
import { SLUG } from '../../common/validators.js';

export class CreateAgencyDto {
  @Matches(SLUG, { message: 'code solo admite minúsculas, números y guiones' })
  @MaxLength(40)
  code: string;

  @IsString()
  @MaxLength(120)
  name: string;

  @IsString()
  @MaxLength(40)
  shortName: string;

  @IsEnum(AgencyTone)
  tone: AgencyTone;

  /** Una indicación por línea. */
  @IsOptional()
  @IsString()
  guidelines?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(32, { each: true })
  emergencyPhones?: string[];
}
