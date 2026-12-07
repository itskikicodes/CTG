import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, type EntityManager, Repository } from 'typeorm';
import { assertDateInRange } from '../common/dates.js';
import { Tour } from '../tours/tour.entity.js';
import { TripsService } from '../trips/trips.service.js';
import { DayActivity } from './day-activity.entity.js';
import { DayNote } from './day-note.entity.js';
import type { CreateDayActivityDto } from './dto/create-day-activity.dto.js';
import type { CreateItineraryDayDto } from './dto/create-itinerary-day.dto.js';
import type { UpdateDayActivityDto } from './dto/update-day-activity.dto.js';
import type { UpdateItineraryDayDto } from './dto/update-itinerary-day.dto.js';
import { ItineraryDay } from './itinerary-day.entity.js';

const DAY_RELATIONS = { activities: true, notes: true } as const;
const DAY_ORDER = {
  activities: { position: 'ASC' },
  notes: { position: 'ASC' },
} as const;

@Injectable()
export class ItineraryService {
  constructor(
    @InjectRepository(ItineraryDay)
    private readonly days: Repository<ItineraryDay>,
    @InjectRepository(DayActivity)
    private readonly activities: Repository<DayActivity>,
    private readonly trips: TripsService,
    private readonly dataSource: DataSource,
  ) {}

  async findByTrip(tripId: string) {
    await this.trips.findById(tripId);
    return this.days.find({
      where: { tripId },
      relations: DAY_RELATIONS,
      order: { dayDate: 'ASC', ...DAY_ORDER },
    });
  }

  async findOne(id: string) {
    const day = await this.days.findOne({
      where: { id },
      relations: DAY_RELATIONS,
      order: DAY_ORDER,
    });
    if (!day) throw new NotFoundException(`Día ${id} no existe`);
    return day;
  }

  async create(tripId: string, dto: CreateItineraryDayDto) {
    const trip = await this.trips.findById(tripId);
    assertDateInRange(dto.dayDate, trip.startDate, trip.endDate, 'dayDate');
    const { activities = [], notes = [], ...data } = dto;
    const id = await this.dataSource.transaction(async (em) => {
      const day = await em.save(em.create(ItineraryDay, { ...data, tripId }));
      await replaceNotes(em, day.id, notes);
      for (const [position, a] of activities.entries()) {
        await assertTourInTrip(em, a.tourId, tripId);
        await em.save(
          em.create(DayActivity, {
            ...a,
            position: a.position ?? position,
            dayId: day.id,
          }),
        );
      }
      return day.id;
    });
    return this.findOne(id);
  }

  async update(id: string, dto: UpdateItineraryDayDto) {
    const day = await this.findOne(id);
    if (dto.dayDate) {
      const trip = await this.trips.findById(day.tripId);
      assertDateInRange(dto.dayDate, trip.startDate, trip.endDate, 'dayDate');
    }
    const { notes, ...data } = dto;
    await this.dataSource.transaction(async (em) => {
      if (Object.keys(data).length) await em.update(ItineraryDay, { id }, data);
      if (notes) await replaceNotes(em, id, notes);
    });
    return this.findOne(id);
  }

  /** Guarda (o borra, si viene vacía) la observación compartida del día. */
  async setObservation(id: string, text: string) {
    await this.findOne(id);
    const value = text.trim();
    await this.days.update(
      { id },
      {
        observation: value || null,
        observationUpdatedAt: value ? new Date() : null,
      },
    );
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.days.remove(await this.findOne(id));
  }

  async addActivity(dayId: string, dto: CreateDayActivityDto) {
    const day = await this.findOne(dayId);
    await assertTourInTrip(this.dataSource.manager, dto.tourId, day.tripId);
    const position = dto.position ?? day.activities.length;
    return this.activities.save(
      this.activities.create({ ...dto, position, dayId }),
    );
  }

  async updateActivity(id: string, dto: UpdateDayActivityDto) {
    const activity = await this.activities.findOne({
      where: { id },
      relations: { day: true },
    });
    if (!activity) throw new NotFoundException(`Actividad ${id} no existe`);
    const { completed, ...data } = dto;
    if (data.tourId !== undefined) {
      await assertTourInTrip(
        this.dataSource.manager,
        data.tourId,
        activity.day.tripId,
      );
    }
    const changes: Partial<DayActivity> = { ...data };
    if (completed !== undefined) {
      changes.completedAt = completed
        ? (activity.completedAt ?? new Date())
        : null;
    }
    if (Object.keys(changes).length)
      await this.activities.update({ id }, changes);
    return this.activities.findOneByOrFail({ id });
  }

  async removeActivity(id: string) {
    const activity = await this.activities.findOneBy({ id });
    if (!activity) throw new NotFoundException(`Actividad ${id} no existe`);
    await this.activities.remove(activity);
  }
}

async function replaceNotes(em: EntityManager, dayId: string, notes: string[]) {
  await em.delete(DayNote, { dayId });
  await em.save(
    notes.map((text, position) =>
      em.create(DayNote, { text, position, dayId }),
    ),
  );
}

async function assertTourInTrip(
  em: EntityManager,
  tourId: string | null | undefined,
  tripId: string,
) {
  if (!tourId) return;
  const exists = await em.existsBy(Tour, { id: tourId, tripId });
  if (!exists)
    throw new BadRequestException(
      'El tour no existe o no pertenece a este viaje',
    );
}
