import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { TimestampedEntity } from '../common/base.entity.js';
import type { Trip } from '../trips/trip.entity.js';
import type { DayActivity } from './day-activity.entity.js';
import type { DayNote } from './day-note.entity.js';

/** Un día del viaje: "13 · Dom · City tour y Getsemaní". */
@Entity('itinerary_days')
@Index('uq_itinerary_days_trip_date', ['tripId', 'dayDate'], { unique: true })
export class ItineraryDay extends TimestampedEntity {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'PK_itinerary_days',
  })
  id: string;

  @Column({ name: 'trip_id', type: 'uuid' })
  tripId: string;

  @ManyToOne('Trip', (trip: Trip) => trip.days, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'trip_id',
    foreignKeyConstraintName: 'FK_itinerary_days_trip',
  })
  trip: Relation<Trip>;

  @Column({ name: 'day_date', type: 'date' })
  dayDate: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  title: string | null;

  /** Día de descanso: levantarse tarde y piscina. */
  @Column({ name: 'is_rest_day', type: 'boolean', default: false })
  isRestDay: boolean;

  /** Observaciones del grupo para el día (compartidas). */
  @Column({ type: 'text', nullable: true })
  observation: string | null;

  @Column({
    name: 'observation_updated_at',
    type: 'timestamptz',
    nullable: true,
  })
  observationUpdatedAt: Date | null;

  @OneToMany('DayActivity', (activity: DayActivity) => activity.day)
  activities: Relation<DayActivity[]>;

  @OneToMany('DayNote', (note: DayNote) => note.day)
  notes: Relation<DayNote[]>;
}
