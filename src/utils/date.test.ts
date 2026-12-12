import { describe, expect, it } from 'vitest';
import {
  formatFullDate,
  formatLaunchDate,
  formatPrecision,
  formatTimeSince,
  formatTimeUntil,
  formatWindow,
  hasExactTime,
} from './date';

const SP = 'America/Sao_Paulo';
const now = new Date('2026-12-10T17:46:00Z'); // 10 dez 2026, 14:46 em Brasília

describe('formatLaunchDate', () => {
  it('converte de UTC para o fuso e omite o ano atual', () => {
    // 13 dez 00:20 UTC = 12 dez 21:20 em Brasília
    expect(formatLaunchDate('2026-12-13T00:20:00Z', { timeZone: SP, now })).toBe('12 dez · 21:20');
  });

  it('mostra o ano quando não é o atual', () => {
    expect(formatLaunchDate('2027-01-10T12:00:00Z', { timeZone: SP, now })).toBe('10 jan 2027 · 09:00');
  });

  it('sem hora quando a precisão é de dia', () => {
    expect(formatLaunchDate('2026-12-15T12:00:00Z', { timeZone: SP, now, precision: 'Day' })).toBe('15 dez');
  });

  it.each([
    ['Month', 'dez 2026'],
    ['Quarter 4', '4º tri 2026'],
    ['Half 2', '2º sem 2026'],
    ['Year', '2026'],
  ])('com precisão %s mostra só o período: %s', (precision, expected) => {
    expect(formatLaunchDate('2026-12-31T00:00:00Z', { timeZone: SP, now, precision })).toBe(expected);
  });

  it('datas sem horário (meia-noite UTC) não caem no dia ou mês anterior no fuso do Brasil', () => {
    // Em Brasília, 2027-01-06T00:00Z seria 05 jan às 21:00; 2027-01-01T00:00Z seria dez 2026.
    expect(formatLaunchDate('2027-01-06T00:00:00Z', { timeZone: SP, now, precision: 'Day' })).toBe('06 jan 2027');
    expect(formatLaunchDate('2027-01-01T00:00:00Z', { timeZone: SP, now, precision: 'Month' })).toBe('jan 2027');
  });

  it.each([null, undefined, '', 'não é data'])('"Data a definir" para %s', (value) => {
    expect(formatLaunchDate(value, { timeZone: SP, now })).toBe('Data a definir');
  });
});

describe('formatFullDate', () => {
  it('data completa com ano e hora', () => {
    expect(formatFullDate('2026-12-13T00:20:00Z', { timeZone: SP })).toBe('12 dez 2026, 21:20');
  });

  it('respeita a precisão', () => {
    expect(formatFullDate('2026-12-15T12:00:00Z', { timeZone: SP, precision: 'Day' })).toBe('15 dez 2026');
    expect(formatFullDate('2026-12-15T12:00:00Z', { timeZone: SP, precision: 'Month' })).toBe('dez 2026');
    expect(formatFullDate('2026-12-31T00:00:00Z', { timeZone: SP, precision: 'Quarter 4' })).toBe('4º tri 2026');
    expect(formatFullDate('2027-01-06T00:00:00Z', { timeZone: SP, precision: 'Day' })).toBe('06 jan 2027');
  });
});

describe('hasExactTime', () => {
  it.each([
    ['Minute', true],
    ['Hour', true],
    [null, true],
    ['Day', false],
    ['Month', false],
    ['Quarter 4', false],
    ['Year', false],
  ])('%s → %s', (precision, expected) => {
    expect(hasExactTime(precision)).toBe(expected);
  });
});

describe('formatTimeUntil', () => {
  it.each([
    ['2026-12-13T00:20:00Z', '2d 6h 34min'],
    ['2026-12-10T23:51:00Z', '6h 5min'],
    ['2026-12-10T17:58:30Z', '12min'],
  ])('até %s → %s', (iso, expected) => {
    expect(formatTimeUntil(iso, now)).toBe(expected);
  });

  it('null para datas que já passaram ou não existem', () => {
    expect(formatTimeUntil('2026-12-01T00:00:00Z', now)).toBeNull();
    expect(formatTimeUntil(null, now)).toBeNull();
  });
});

describe('formatTimeSince', () => {
  it.each([
    ['2026-12-08T02:10:00Z', '2d 15h 36min'],
    ['2026-12-10T14:44:00Z', '3h 2min'],
    ['2026-12-10T17:41:00Z', '5min'],
  ])('desde %s → %s', (iso, expected) => {
    expect(formatTimeSince(iso, now)).toBe(expected);
  });

  it('null para datas futuras ou que não existem', () => {
    expect(formatTimeSince('2026-12-13T00:20:00Z', now)).toBeNull();
    expect(formatTimeSince(null, now)).toBeNull();
  });
});

describe('formatPrecision', () => {
  it.each([
    ['Minute', 'minuto'],
    ['Day', 'dia'],
    ['Month', 'mês'],
    ['Quarter 4', 'trimestre'],
    ['Half 1', 'semestre'],
    ['Algo Novo', 'Algo Novo'],
  ])('%s → %s', (precision, expected) => {
    expect(formatPrecision(precision)).toBe(expected);
  });

  it('null sem precisão', () => {
    expect(formatPrecision(null)).toBeNull();
  });
});

describe('formatWindow', () => {
  it('início e fim no fuso local', () => {
    expect(formatWindow('2026-12-13T00:20:00Z', '2026-12-13T04:20:00Z', { timeZone: SP })).toBe('21:20 às 01:20');
  });

  it('janela instantânea', () => {
    expect(formatWindow('2026-12-13T00:20:00Z', '2026-12-13T00:20:00Z', { timeZone: SP })).toBe('Instantânea, 21:20');
  });

  it('null se faltar uma das pontas', () => {
    expect(formatWindow(null, '2026-12-13T00:20:00Z')).toBeNull();
  });
});
