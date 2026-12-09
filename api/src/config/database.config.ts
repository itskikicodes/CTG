import type { DataSourceOptions } from 'typeorm';
import { Agency } from '../agencies/agency.entity.js';
import { MIGRATIONS } from '../database/migrations/index.js';
import { DayActivity } from '../itinerary/day-activity.entity.js';
import { DayNote } from '../itinerary/day-note.entity.js';
import { ItineraryDay } from '../itinerary/itinerary-day.entity.js';
import { TourDetail } from '../tours/tour-detail.entity.js';
import { TourInclusion } from '../tours/tour-inclusion.entity.js';
import { TourTask } from '../tours/tour-task.entity.js';
import { Tour } from '../tours/tour.entity.js';
import { TripFact } from '../trips/trip-fact.entity.js';
import { Trip } from '../trips/trip.entity.js';

export const ENTITIES = [
  Trip,
  TripFact,
  Agency,
  Tour,
  TourDetail,
  TourInclusion,
  TourTask,
  ItineraryDay,
  DayActivity,
  DayNote,
];

export function buildDataSourceOptions(
  env: NodeJS.ProcessEnv = process.env,
): DataSourceOptions {
  return {
    type: 'postgres',
    host: env.DB_HOST ?? 'localhost',
    port: Number(env.DB_PORT ?? 5432),
    username: env.DB_USER ?? 'ctg',
    password: env.DB_PASSWORD ?? 'ctg',
    database: env.DB_NAME ?? 'ctg',
    entities: ENTITIES,
    migrations: MIGRATIONS,
    migrationsTableName: 'migrations',
    // El esquema se gestiona solo con migraciones.
    synchronize: false,
    logging: env.DB_LOGGING === 'true',
  };
}
