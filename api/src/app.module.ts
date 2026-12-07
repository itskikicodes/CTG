import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgenciesModule } from './agencies/agencies.module.js';
import { buildDataSourceOptions } from './config/database.config.js';
import { ItineraryModule } from './itinerary/itinerary.module.js';
import { ToursModule } from './tours/tours.module.js';
import { TripsModule } from './trips/trips.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      useFactory: () => buildDataSourceOptions(process.env),
    }),
    TripsModule,
    AgenciesModule,
    ToursModule,
    ItineraryModule,
  ],
})
export class AppModule {}
