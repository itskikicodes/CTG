import { PartialType } from '@nestjs/mapped-types';
import { CreateAgencyDto } from './create-agency.dto.js';

export class UpdateAgencyDto extends PartialType(CreateAgencyDto) {}
