import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import type { Tour } from './tour.entity.js';

/** "Encuentro · Punto asignado en Bocagrande…" */
@Entity('tour_details')
@Index('idx_tour_details_tour', ['tourId', 'position'])
export class TourDetail {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'PK_tour_details',
  })
  id: string;

  @Column({ name: 'tour_id', type: 'uuid' })
  tourId: string;

  @ManyToOne('Tour', (tour: Tour) => tour.details, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'tour_id',
    foreignKeyConstraintName: 'FK_tour_details_tour',
  })
  tour: Relation<Tour>;

  @Column({ type: 'smallint', default: 0 })
  position: number;

  @Column({ type: 'varchar', length: 60 })
  label: string;

  @Column({ type: 'text' })
  value: string;
}
