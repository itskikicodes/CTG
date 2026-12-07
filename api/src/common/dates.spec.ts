import { BadRequestException } from '@nestjs/common';
import { assertDateInRange, eachDate } from './dates.js';

describe('eachDate', () => {
  it('incluye ambos extremos', () => {
    expect(eachDate('2026-12-12', '2026-12-14')).toEqual([
      '2026-12-12',
      '2026-12-13',
      '2026-12-14',
    ]);
  });

  it('cruza meses y años', () => {
    expect(eachDate('2026-12-31', '2027-01-01')).toEqual([
      '2026-12-31',
      '2027-01-01',
    ]);
  });
});

describe('assertDateInRange', () => {
  it('acepta fechas dentro del rango', () => {
    expect(() =>
      assertDateInRange('2026-12-21', '2026-12-12', '2026-12-21'),
    ).not.toThrow();
  });

  it('rechaza fechas fuera del rango', () => {
    expect(() =>
      assertDateInRange('2026-12-22', '2026-12-12', '2026-12-21'),
    ).toThrow(BadRequestException);
  });
});
