import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateDayActivityDto {
  /** "2:05 pm", "Mediodía", "Noche" */
  @IsString()
  @MinLength(1)
  @MaxLength(24)
  timeLabel: string;

  @IsString()
  @MinLength(1)
  description: string;

  @IsOptional()
  @IsUUID()
  tourId?: string | null;

  /** Si no se envía, va al final del día. */
  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}
