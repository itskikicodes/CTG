import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateTourDto } from './dto/create-tour.dto.js';
import { UpdateTourDto } from './dto/update-tour.dto.js';
import { UpdateTourTaskDto } from './dto/update-tour-task.dto.js';
import { ToursService } from './tours.service.js';

@Controller()
export class ToursController {
  constructor(private readonly tours: ToursService) {}

  @Get('trips/:tripId/tours')
  findByTrip(@Param('tripId', ParseUUIDPipe) tripId: string) {
    return this.tours.findByTrip(tripId);
  }

  @Post('trips/:tripId/tours')
  create(
    @Param('tripId', ParseUUIDPipe) tripId: string,
    @Body() dto: CreateTourDto,
  ) {
    return this.tours.create(tripId, dto);
  }

  @Get('tours/:id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.tours.findOne(id);
  }

  @Patch('tours/:id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateTourDto) {
    return this.tours.update(id, dto);
  }

  /** `{ "done": true }` marca el pendiente como hecho. */
  @Patch('tour-tasks/:id')
  setTaskDone(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTourTaskDto,
  ) {
    return this.tours.setTaskDone(id, dto.done);
  }

  @Delete('tours/:id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.tours.remove(id);
  }
}
