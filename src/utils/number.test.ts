import { describe, expect, it } from 'vitest';
import { formatCoordinates, formatMeasure, formatNumber, formatUsdCompact } from './number';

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

describe('formatUsdCompact', () => {
  it.each([
    [52000000, 'US$ 52 mi'],
    [67500000, 'US$ 67,5 mi'],
    [1500000000, 'US$ 1,5 bi'],
    [850000, 'US$ 850 mil'],
    [999, 'US$ 999'],
  ])('%s → %s', (value, expected) => {
    expect(formatUsdCompact(value)).toBe(expected);
  });

  it('null sem valor', () => {
    expect(formatUsdCompact(null)).toBeNull();
  });
});

describe('formatCoordinates', () => {
  it('indica hemisfério com N/S e L/O', () => {
    expect(formatCoordinates(34.632, -120.611)).toBe('34,632° N · 120,611° O');
    expect(formatCoordinates(-5.79, 35.2)).toBe('5,79° S · 35,2° L');
  });

  it('null sem as duas coordenadas', () => {
    expect(formatCoordinates(null, 10)).toBeNull();
  });
});
