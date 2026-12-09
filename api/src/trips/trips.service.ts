import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { eachDate } from '../common/dates.js';
import { withPositions } from '../common/positions.js';
import { ItineraryDay } from '../itinerary/itinerary-day.entity.js';
import type { CreateTripDto } from './dto/create-trip.dto.js';
import type { UpdateTripDto } from './dto/update-trip.dto.js';
import { TripFact } from './trip-fact.entity.js';
import { Trip } from './trip.entity.js';

@Injectable()
export class TripsService {
  constructor(
    @InjectRepository(Trip) private readonly trips: Repository<Trip>,
    private readonly dataSource: DataSource,
  ) {}

  findAll() {
    return this.trips.find({ order: { startDate: 'ASC' } });
  }

  /**
   * El viaje completo, tal como lo pinta la página. Los tours van aparte y las
   * actividades los referencian por `tourId`.
   */
  async findBySlug(slug: string) {
    const trip = await this.trips.findOne({
      where: { slug },
      relations: {
        facts: true,
        tours: { agency: true, details: true, inclusions: true, tasks: true },
        days: { activities: true, notes: true },
      },
      order: {
        facts: { position: 'ASC' },
        tours: {
          name: 'ASC',
          details: { position: 'ASC' },
          inclusions: { position: 'ASC' },
          tasks: { position: 'ASC' },
        },
        days: {
          dayDate: 'ASC',
          activities: { position: 'ASC' },
          notes: { position: 'ASC' },
        },
      },
    });
    if (!trip) throw new NotFoundException(`Viaje "${slug}" no existe`);
    return trip;
  }

  async findById(id: string) {
    const trip = await this.trips.findOneBy({ id });
    if (!trip) throw new NotFoundException(`Viaje ${id} no existe`);
    return trip;
  }

  /** Crea el viaje y un día vacío por cada fecha del rango. */
  async create(dto: CreateTripDto) {
    assertRange(dto.startDate, dto.endDate);
    const { facts = [], ...data } = dto;
    return this.dataSource.transaction(async (em) => {
      const trip = await em.save(em.create(Trip, data));
      await em.save(
        withPositions(facts).map((f) =>
          em.create(TripFact, { ...f, tripId: trip.id }),
        ),
      );
      await em.save(
        eachDate(trip.startDate, trip.endDate).map((dayDate) =>
          em.create(ItineraryDay, { tripId: trip.id, dayDate }),
        ),
      );
      return trip;
    });
  }

  /**
   * Al cambiar fechas se agregan los días que falten. No se reduce el rango si
   * quedarían días fuera: hay que borrarlos antes.
   */
  async update(id: string, dto: UpdateTripDto) {
    const { facts, ...data } = dto;
    return this.dataSource.transaction(async (em) => {
      const trip = await em.findOneBy(Trip, { id });
      if (!trip) throw new NotFoundException(`Viaje ${id} no existe`);
      const merged = Object.assign(trip, data);
      assertRange(merged.startDate, merged.endDate);

      const outside = await em
        .createQueryBuilder(ItineraryDay, 'd')
        .where('d.trip_id = :id', { id })
        .andWhere('(d.day_date < :start OR d.day_date > :end)', {
          start: merged.startDate,
          end: merged.endDate,
        })
        .getCount();
      if (outside > 0) {
        throw new ConflictException(
          `Hay ${outside} día(s) fuera del nuevo rango; elimínalos primero`,
        );
      }

      const saved = await em.save(merged);

      if (facts) {
        await em.delete(TripFact, { tripId: id });
        await em.save(
          withPositions(facts).map((f) =>
            em.create(TripFact, { ...f, tripId: id }),
          ),
        );
      }

      const existing = new Set(
        (await em.findBy(ItineraryDay, { tripId: id })).map((d) => d.dayDate),
      );
      const missing = eachDate(saved.startDate, saved.endDate).filter(
        (d) => !existing.has(d),
      );
      if (missing.length) {
        await em.save(
          missing.map((dayDate) =>
            em.create(ItineraryDay, { tripId: id, dayDate }),
          ),
        );
      }
      return saved;
    });
  }

  async remove(id: string) {
    await this.trips.remove(await this.findById(id));
  }
}

function assertRange(start: string, end: string) {
  if (end < start) {
    throw new BadRequestException('endDate no puede ser anterior a startDate');
  }
}
