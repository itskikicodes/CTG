import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Agency } from './agency.entity.js';
import type { CreateAgencyDto } from './dto/create-agency.dto.js';
import type { UpdateAgencyDto } from './dto/update-agency.dto.js';

@Injectable()
export class AgenciesService {
  constructor(
    @InjectRepository(Agency) private readonly agencies: Repository<Agency>,
  ) {}

  findAll() {
    return this.agencies.find({ order: { name: 'ASC' } });
  }

  async findOne(id: string) {
    const agency = await this.agencies.findOneBy({ id });
    if (!agency) throw new NotFoundException(`Agencia ${id} no existe`);
    return agency;
  }

  create(dto: CreateAgencyDto) {
    return this.agencies.save(this.agencies.create(dto));
  }

  async update(id: string, dto: UpdateAgencyDto) {
    const agency = await this.findOne(id);
    return this.agencies.save(this.agencies.merge(agency, dto));
  }

  async remove(id: string) {
    await this.agencies.remove(await this.findOne(id));
  }
}
