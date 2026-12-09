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

/** Algo que la agencia pidió hacer antes del tour: "Enviar nombres y documentos". */
@Entity('tour_tasks')
@Index('idx_tour_tasks_tour', ['tourId', 'position'])
export class TourTask {
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'PK_tour_tasks' })
  id: string;

  @Column({ name: 'tour_id', type: 'uuid' })
  tourId: string;

  @ManyToOne('Tour', (tour: Tour) => tour.tasks, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'tour_id',
    foreignKeyConstraintName: 'FK_tour_tasks_tour',
  })
  tour: Relation<Tour>;

  @Column({ type: 'smallint', default: 0 })
  position: number;

  @Column({ type: 'text' })
  text: string;

  /** Cuándo se marcó como hecho; null = pendiente. */
  @Column({ name: 'done_at', type: 'timestamptz', nullable: true })
  doneAt: Date | null;
}
