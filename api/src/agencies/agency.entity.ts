import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { TimestampedEntity } from '../common/base.entity.js';
import { AgencyTone } from '../common/enums.js';

/** Operador de tours: Talaso Tours, Discovering Colombia. */
@Entity('agencies')
@Unique('UQ_agencies_code', ['code'])
export class Agency extends TimestampedEntity {
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'PK_agencies' })
  id: string;

  /** Clave estable: "talaso". */
  @Column({ type: 'varchar', length: 40 })
  code: string;

  /** "Talaso Tours" */
  @Column({ type: 'varchar', length: 120 })
  name: string;

  /** Texto de la etiqueta: "Talaso". */
  @Column({ name: 'short_name', type: 'varchar', length: 40 })
  shortName: string;

  @Column({ type: 'enum', enum: AgencyTone, enumName: 'agency_tone' })
  tone: AgencyTone;

  /** Indicaciones que aplican a todos sus tours, una por línea. */
  @Column({ type: 'text', nullable: true })
  guidelines: string | null;

  /** WhatsApp de emergencia de la agencia. */
  @Column({
    name: 'emergency_phones',
    type: 'varchar',
    length: 32,
    array: true,
    default: () => "'{}'",
  })
  emergencyPhones: string[];
}
