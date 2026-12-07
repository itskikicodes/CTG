import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateItineraryDayDto } from './create-itinerary-day.dto.js';

/** Las actividades se editan en /activities. */
export class UpdateItineraryDayDto extends PartialType(
  OmitType(CreateItineraryDayDto, ['activities'] as const),
) {}
