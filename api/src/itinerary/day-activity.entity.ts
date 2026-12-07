import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { TimestampedEntity } from '../common/base.entity.js';
import type { Tour } from '../tours/tour.entity.js';
import type { ItineraryDay } from './itinerary-day.entity.js';

/** Una línea del horario del día: "8:30 am · City Tour". */
@Entity('day_activities')
@Index('idx_day_activities_day', ['dayId', 'position'])
export class DayActivity extends TimestampedEntity {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'PK_day_activities',
  })
  id: string;

  @Column({ name: 'day_id', type: 'uuid' })
  dayId: string;

  @ManyToOne('ItineraryDay', (day: ItineraryDay) => day.activities, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'day_id',
    foreignKeyConstraintName: 'FK_day_activities_day',
  })
  day: Relation<ItineraryDay>;

  @Column({ type: 'smallint', default: 0 })
  position: number;

  /** Texto libre: "2:05 pm", "Mediodía", "Noche". */
  @Column({ name: 'time_label', type: 'varchar', length: 24 })
  timeLabel: string;

  @Column({ type: 'text' })
  description: string;

  /** Si la actividad es un tour contratado. */
  @Column({ name: 'tour_id', type: 'uuid', nullable: true })
  tourId: string | null;

  @ManyToOne('Tour', { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({
    name: 'tour_id',
    foreignKeyConstraintName: 'FK_day_activities_tour',
  })
  tour: Relation<Tour> | null;

  /** Marcada como hecha por el grupo. */
  @Column({ name: 'completed_at', type: 'timestamptz', nullable: true })
  completedAt: Date | null;
}
