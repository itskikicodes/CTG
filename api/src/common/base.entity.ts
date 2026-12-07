import { CreateDateColumn, UpdateDateColumn } from 'typeorm';

/** Columnas de auditoría comunes. Cada entidad declara su PK con nombre de constraint propio. */
export abstract class TimestampedEntity {
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
