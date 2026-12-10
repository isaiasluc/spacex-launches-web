import { describe, expect, it } from 'vitest';
import { getStatusInfo } from './status';

describe('getStatusInfo', () => {
  it.each([
    ['Go', 'Confirmado', 'success'],
    ['TBC', 'A confirmar', 'warning'],
    ['TBD', 'Indefinido', 'neutral'],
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
