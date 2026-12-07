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
  Put,
} from '@nestjs/common';
import { CreateDayActivityDto } from './dto/create-day-activity.dto.js';
import { CreateItineraryDayDto } from './dto/create-itinerary-day.dto.js';
import { UpdateDayActivityDto } from './dto/update-day-activity.dto.js';
import { UpdateItineraryDayDto } from './dto/update-itinerary-day.dto.js';
import { UpdateObservationDto } from './dto/update-observation.dto.js';
import { ItineraryService } from './itinerary.service.js';

@Controller()
export class ItineraryController {
  constructor(private readonly itinerary: ItineraryService) {}

  @Get('trips/:tripId/days')
  findByTrip(@Param('tripId', ParseUUIDPipe) tripId: string) {
    return this.itinerary.findByTrip(tripId);
  }

  @Post('trips/:tripId/days')
  create(
    @Param('tripId', ParseUUIDPipe) tripId: string,
    @Body() dto: CreateItineraryDayDto,
  ) {
    return this.itinerary.create(tripId, dto);
  }

  @Get('days/:id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.itinerary.findOne(id);
  }

  @Patch('days/:id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateItineraryDayDto,
  ) {
    return this.itinerary.update(id, dto);
  }

  @Put('days/:id/observation')
  setObservation(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateObservationDto,
  ) {
    return this.itinerary.setObservation(id, dto.text);
  }

  @Delete('days/:id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.itinerary.remove(id);
  }

  @Post('days/:id/activities')
  addActivity(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateDayActivityDto,
  ) {
    return this.itinerary.addActivity(id, dto);
  }

  /** También sirve para marcar como hecha: `{ "completed": true }`. */
  @Patch('activities/:id')
  updateActivity(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDayActivityDto,
  ) {
    return this.itinerary.updateActivity(id, dto);
  }

  @Delete('activities/:id')
  @HttpCode(204)
  removeActivity(@Param('id', ParseUUIDPipe) id: string) {
    return this.itinerary.removeActivity(id);
  }
}
