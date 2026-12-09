import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TripsModule } from '../trips/trips.module.js';
import { TourDetail } from './tour-detail.entity.js';
import { TourInclusion } from './tour-inclusion.entity.js';
import { TourTask } from './tour-task.entity.js';
import { Tour } from './tour.entity.js';
import { ToursController } from './tours.controller.js';
import { ToursService } from './tours.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tour, TourDetail, TourInclusion, TourTask]),
    TripsModule,
  ],
  controllers: [ToursController],
  providers: [ToursService],
})
export class ToursModule {}
