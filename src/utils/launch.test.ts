import { describe, expect, it } from 'vitest';
import { getLaunchTitle, getShortLocation } from './launch';

describe('getLaunchTitle', () => {
  it('usa o nome da missão', () => {
    expect(getLaunchTitle({ name: 'Falcon 9 Block 5 | NROL-105', mission: { name: 'NROL-105', type: null, description: null, orbit: null } })).toBe('NROL-105');
  });

  it('sem missão, usa o trecho depois do "|"', () => {
    expect(getLaunchTitle({ name: 'Falcon Heavy | Exemplo', mission: null })).toBe('Exemplo');
  });

  it('sem "|", usa o nome inteiro', () => {
    expect(getLaunchTitle({ name: 'Starship Flight 12', mission: null })).toBe('Starship Flight 12');
  });
});

describe('getShortLocation', () => {
  it('primeiro trecho do local', () => {
    expect(getShortLocation({ launchpad: { name: 'SLC-4E', location: 'Vandenberg SFB, CA, USA', mapUrl: null } })).toBe('Vandenberg SFB');
  });

  it('cai para o nome da plataforma e depois para null', () => {
    expect(getShortLocation({ launchpad: { name: 'Space Launch Complex 40', location: null, mapUrl: null } })).toBe('Space Launch Complex 40');
    expect(getShortLocation({ launchpad: null })).toBeNull();
  });
});
