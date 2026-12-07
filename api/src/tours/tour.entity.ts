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
import type { Agency } from '../agencies/agency.entity.js';
import { TimestampedEntity } from '../common/base.entity.js';
import type { Trip } from '../trips/trip.entity.js';
import type { TourDetail } from './tour-detail.entity.js';
import type { TourInclusion } from './tour-inclusion.entity.js';

/** Un tour contratado para el viaje: "City Tour", "Tour 3 Islas Premium"… */
@Entity('tours')
@Index('idx_tours_trip', ['tripId'])
export class Tour extends TimestampedEntity {
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'PK_tours' })
  id: string;

  @Column({ name: 'trip_id', type: 'uuid' })
  tripId: string;

  @ManyToOne('Trip', (trip: Trip) => trip.tours, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'trip_id', foreignKeyConstraintName: 'FK_tours_trip' })
  trip: Relation<Trip>;

  @Column({ name: 'agency_id', type: 'uuid', nullable: true })
  agencyId: string | null;

  @ManyToOne('Agency', { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({
    name: 'agency_id',
    foreignKeyConstraintName: 'FK_tours_agency',
  })
  agency: Relation<Agency> | null;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  /** "Pagar ese día": "65.000 COP (saldo)". Vacío = nada que pagar. */
  @Column({ name: 'payment_due', type: 'varchar', length: 160, nullable: true })
  paymentDue: string | null;

  /** "Indicaciones". Vacío = "Pendientes de agregar". */
  @Column({ type: 'text', nullable: true })
  directions: string | null;

  /** Filas de horario y logística: Horario, Encuentro, Zarpe… */
  @OneToMany('TourDetail', (detail: TourDetail) => detail.tour)
  details: Relation<TourDetail[]>;

  /** Lista "Incluye". */
  @OneToMany('TourInclusion', (inclusion: TourInclusion) => inclusion.tour)
  inclusions: Relation<TourInclusion[]>;
}
