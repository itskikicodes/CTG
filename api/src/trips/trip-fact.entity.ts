import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import type { Trip } from './trip.entity.js';

/** Dato rápido bajo la portada: "Vuelos · Copa vía Panamá". */
@Entity('trip_facts')
@Index('idx_trip_facts_trip', ['tripId', 'position'])
export class TripFact {
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'PK_trip_facts' })
  id: string;

  @Column({ name: 'trip_id', type: 'uuid' })
  tripId: string;

  @ManyToOne('Trip', (trip: Trip) => trip.facts, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'trip_id',
    foreignKeyConstraintName: 'FK_trip_facts_trip',
  })
  trip: Relation<Trip>;

  @Column({ type: 'smallint', default: 0 })
  position: number;

  @Column({ type: 'varchar', length: 60 })
  label: string;

  @Column({ type: 'varchar', length: 160 })
  value: string;
}
