import { describe, expect, it } from 'vitest';
import { getLandingInfo, getStatusInfo } from './status';

describe('getStatusInfo', () => {
  it.each([
    ['Go', 'Confirmado', 'success'],
    ['TBC', 'Data a confirmar', 'warning'],
    ['TBD', 'Data a definir', 'neutral'],
    ['Hold', 'Em espera', 'warning'],
    ['In Flight', 'Em voo', 'success'],
    ['Success', 'Sucesso', 'success'],
    ['Failure', 'Falha', 'danger'],
    ['Partial Failure', 'Falha parcial', 'danger'],
  ])('%s → %s (%s)', (abbrev, label, tone) => {
    expect(getStatusInfo({ name: 'qualquer', abbrev })).toEqual({ label, tone });
  });

  it('status desconhecido mostra o nome da API em tom neutro', () => {
    expect(getStatusInfo({ name: 'Launch Was Scrubbed', abbrev: 'Scrub' })).toEqual({
      label: 'Launch Was Scrubbed',
      tone: 'neutral',
    });
  });

  it('sem status', () => {
    expect(getStatusInfo(null)).toEqual({ label: 'Sem status', tone: 'neutral' });
  });
});

describe('getLandingInfo', () => {
  const landing = { attempt: true, success: null, location: null, locationAbbrev: null, type: null, description: null, downrangeKm: null };

  it.each([
    [{ ...landing, success: true }, 'Pousou', 'success'],
    [{ ...landing, success: false }, 'Pouso falhou', 'danger'],
    [landing, 'Resultado após o lançamento', 'neutral'],
    [{ ...landing, attempt: false }, 'Sem tentativa de pouso', 'neutral'],
    [null, 'Sem tentativa de pouso', 'neutral'],
  ])('%#: %s → %s', (value, label, tone) => {
    expect(getLandingInfo(value)).toEqual({ label, tone });
  });
});
