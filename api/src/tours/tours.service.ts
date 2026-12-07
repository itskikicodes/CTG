import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, type EntityManager, Repository } from 'typeorm';
import { withPositions } from '../common/positions.js';
import { TripsService } from '../trips/trips.service.js';
import type { CreateTourDto } from './dto/create-tour.dto.js';
import type { UpdateTourDto } from './dto/update-tour.dto.js';
import { TourDetail } from './tour-detail.entity.js';
import { TourInclusion } from './tour-inclusion.entity.js';
import { Tour } from './tour.entity.js';

@Injectable()
export class ToursService {
  constructor(
    @InjectRepository(Tour) private readonly tours: Repository<Tour>,
    private readonly trips: TripsService,
    private readonly dataSource: DataSource,
  ) {}

  async findByTrip(tripId: string) {
    await this.trips.findById(tripId);
    return this.tours.find({
      where: { tripId },
      relations: { agency: true, details: true, inclusions: true },
      order: {
        name: 'ASC',
        details: { position: 'ASC' },
        inclusions: { position: 'ASC' },
      },
    });
  }

  async findOne(id: string) {
    const tour = await this.tours.findOne({
      where: { id },
      relations: { agency: true, details: true, inclusions: true },
      order: { details: { position: 'ASC' }, inclusions: { position: 'ASC' } },
    });
    if (!tour) throw new NotFoundException(`Tour ${id} no existe`);
    return tour;
  }

  async create(tripId: string, dto: CreateTourDto) {
    await this.trips.findById(tripId);
    const { details = [], inclusions = [], ...data } = dto;
    const id = await this.dataSource.transaction(async (em) => {
      const tour = await em.save(em.create(Tour, { ...data, tripId }));
      await replaceChildren(em, tour.id, details, inclusions);
      return tour.id;
    });
    return this.findOne(id);
  }

  async update(id: string, dto: UpdateTourDto) {
    await this.findOne(id);
    const { details, inclusions, ...data } = dto;
    await this.dataSource.transaction(async (em) => {
      if (Object.keys(data).length) await em.update(Tour, { id }, data);
      await replaceChildren(em, id, details, inclusions);
    });
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.tours.remove(await this.findOne(id));
  }
}

async function replaceChildren(
  em: EntityManager,
  tourId: string,
  details?: { label: string; value: string }[],
  inclusions?: string[],
) {
  if (details) {
    await em.delete(TourDetail, { tourId });
    await em.save(
      withPositions(details).map((d) =>
        em.create(TourDetail, { ...d, tourId }),
      ),
    );
  }
  if (inclusions) {
    await em.delete(TourInclusion, { tourId });
    await em.save(
      inclusions.map((description, position) =>
        em.create(TourInclusion, { description, position, tourId }),
      ),
    );
  }
}
