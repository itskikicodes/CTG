import {
  Check,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  type Relation,
} from 'typeorm';
import { TimestampedEntity } from '../common/base.entity.js';
import type { ItineraryDay } from '../itinerary/itinerary-day.entity.js';
import type { Tour } from '../tours/tour.entity.js';
import type { TripFact } from './trip-fact.entity.js';

@Entity('trips')
@Unique('UQ_trips_slug', ['slug'])
@Check('chk_trips_dates', '"end_date" >= "start_date"')
@Check('chk_trips_travelers', '"travelers_count" > 0')
export class Trip extends TimestampedEntity {
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'PK_trips' })
  id: string;

  /** Identificador para la URL: "cartagena-2026". */
  @Column({ type: 'varchar', length: 80 })
  slug: string;

  /** "Cartagena de Indias" */
  @Column({ type: 'varchar', length: 120 })
  title: string;

  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @Column({ name: 'end_date', type: 'date' })
  endDate: string;

  @Column({ name: 'travelers_count', type: 'smallint', default: 1 })
  travelersCount: number;

  @Column({ type: 'varchar', length: 64, default: 'America/Bogota' })
  timezone: string;

  /** "Pagos en el viaje: en efectivo y en pesos colombianos." */
  @Column({ name: 'payment_note', type: 'text', nullable: true })
  paymentNote: string | null;

  @OneToMany('TripFact', (fact: TripFact) => fact.trip)
  facts: Relation<TripFact[]>;

  @OneToMany('ItineraryDay', (day: ItineraryDay) => day.trip)
  days: Relation<ItineraryDay[]>;

  @OneToMany('Tour', (tour: Tour) => tour.trip)
  tours: Relation<Tour[]>;
}
