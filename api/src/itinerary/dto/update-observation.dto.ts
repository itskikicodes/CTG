import { IsString, MaxLength } from 'class-validator';

export class UpdateObservationDto {
  /** Texto vacío borra la observación. */
  @IsString()
  @MaxLength(4000)
  text: string;
}
