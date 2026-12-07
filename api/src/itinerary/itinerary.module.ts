import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TripsModule } from '../trips/trips.module.js';
import { DayActivity } from './day-activity.entity.js';
import { DayNote } from './day-note.entity.js';
import { ItineraryController } from './itinerary.controller.js';
import { ItineraryDay } from './itinerary-day.entity.js';
import { ItineraryService } from './itinerary.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([ItineraryDay, DayActivity, DayNote]),
    TripsModule,
  ],
  controllers: [ItineraryController],
  providers: [ItineraryService],
})
export class ItineraryModule {}
