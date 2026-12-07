import { BadRequestException } from '@nestjs/common';

/** Fechas `date` de Postgres como "YYYY-MM-DD"; se comparan como texto. */
export function assertDateInRange(
  date: string,
  start: string,
  end: string,
  field = 'date',
): void {
  if (date < start || date > end) {
    throw new BadRequestException(
      `${field} (${date}) debe estar entre ${start} y ${end}`,
    );
  }
}

/** Todas las fechas entre start y end, inclusive. */
export function eachDate(start: string, end: string): string[] {
  const dates: string[] = [];
  const cursor = new Date(`${start}T00:00:00Z`);
  const last = new Date(`${end}T00:00:00Z`);
  while (cursor <= last) {
    dates.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}
