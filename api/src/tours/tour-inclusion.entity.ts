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

/** Un punto de "Incluye": "Chiva típica y guía certificado". */
@Entity('tour_inclusions')
@Index('idx_tour_inclusions_tour', ['tourId', 'position'])
export class TourInclusion {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'PK_tour_inclusions',
  })
  id: string;

  @Column({ name: 'tour_id', type: 'uuid' })
  tourId: string;

  @ManyToOne('Tour', (tour: Tour) => tour.inclusions, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'tour_id',
    foreignKeyConstraintName: 'FK_tour_inclusions_tour',
  })
  tour: Relation<Tour>;

  @Column({ type: 'smallint', default: 0 })
  position: number;

  @Column({ type: 'text' })
  description: string;
}
