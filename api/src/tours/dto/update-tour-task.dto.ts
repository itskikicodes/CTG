import { IsBoolean } from 'class-validator';

export class UpdateTourTaskDto {
  @IsBoolean()
  done: boolean;
}
