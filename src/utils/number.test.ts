import { describe, expect, it } from 'vitest';
import { formatMeasure, formatNumber } from './number';

describe('formatNumber', () => {
  it('usa ponto para milhar e vírgula para decimal', () => {
    expect(formatNumber(22800)).toBe('22.800');
    expect(formatNumber(3.65)).toBe('3,65');
    expect(formatNumber(null)).toBeNull();
  });
});

describe('formatMeasure', () => {
  it.each([
    [70, 'm', '70 m'],
    [3.65, 'm', '3,65 m'],
    [549, 't', '549 t'],
    [22800, 'kg', '22.800 kg'],
    [574, 'km', '574 km'],
  ])('%s %s → %s', (value, unit, expected) => {
    expect(formatMeasure(value, unit)).toBe(expected);
  });

  it('null sem valor (mas 0 é valor)', () => {
    expect(formatMeasure(null, 'm')).toBeNull();
    expect(formatMeasure(0, 'km')).toBe('0 km');
  });
});
