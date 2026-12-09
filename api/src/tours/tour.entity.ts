import {
  Check,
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
import type { TourTask } from './tour-task.entity.js';

/** Un tour contratado para el viaje: "City Tour", "Tour 3 Islas Premium"… */
@Entity('tours')
@Index('idx_tours_trip', ['tripId'])
@Check('chk_tours_balance_due', '"balance_due" >= 0')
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

  /**
   * Saldo con la agencia, en pesos colombianos y para todo el grupo.
   * 0 = pagado al 100% · null = sin confirmar.
   */
  @Column({ name: 'balance_due', type: 'integer', nullable: true })
  balanceDue: number | null;

  /** Cuándo se pagó el saldo (se marca en la actividad). */
  @Column({ name: 'balance_paid_at', type: 'timestamptz', nullable: true })
  balancePaidAt: Date | null;

  /** Otros pagos ese día, fuera del saldo: "38.000 COP (tasa portuaria)". */
  @Column({ name: 'payment_due', type: 'varchar', length: 160, nullable: true })
  paymentDue: string | null;

  /** Persona de contacto: guía u operador en el muelle. */
  @Column({
    name: 'contact_name',
    type: 'varchar',
    length: 120,
    nullable: true,
  })
  contactName: string | null;

  @Column({
    name: 'contact_phone',
    type: 'varchar',
    length: 32,
    nullable: true,
  })
  contactPhone: string | null;

  /** "Guía · solo en caso de novedades", "Preguntar por ella al llegar". */
  @Column({
    name: 'contact_note',
    type: 'varchar',
    length: 160,
    nullable: true,
  })
  contactNote: string | null;

  /** "Indicaciones" de la agencia, una por línea. Vacío = "Pendientes de agregar". */
  @Column({ type: 'text', nullable: true })
  directions: string | null;

  /** Filas de horario y logística: Horario, Encuentro, Zarpe… */
  @OneToMany('TourDetail', (detail: TourDetail) => detail.tour)
  details: Relation<TourDetail[]>;

  /** Lo que la agencia pidió hacer antes del tour. */
  @OneToMany('TourTask', (task: TourTask) => task.tour)
  tasks: Relation<TourTask[]>;

  /** Lista "Incluye". */
  @OneToMany('TourInclusion', (inclusion: TourInclusion) => inclusion.tour)
  inclusions: Relation<TourInclusion[]>;
}
