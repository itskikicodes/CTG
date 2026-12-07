import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import type { ItineraryDay } from './itinerary-day.entity.js';

/** Nota práctica del día: "Del aeropuerto a Bocagrande son unos 20 minutos en taxi." */
@Entity('day_notes')
@Index('idx_day_notes_day', ['dayId', 'position'])
export class DayNote {
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'PK_day_notes' })
  id: string;

  @Column({ name: 'day_id', type: 'uuid' })
  dayId: string;

  @ManyToOne('ItineraryDay', (day: ItineraryDay) => day.notes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'day_id', foreignKeyConstraintName: 'FK_day_notes_day' })
  day: Relation<ItineraryDay>;

  @Column({ type: 'smallint', default: 0 })
  position: number;

  @Column({ type: 'text' })
  text: string;
}
