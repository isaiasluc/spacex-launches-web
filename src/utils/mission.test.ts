import { describe, expect, it } from 'vitest';
import { getMissionTypeLabel } from './mission';

describe('getMissionTypeLabel', () => {
  it.each([
    ['Government/Top secret', 'Governamental/Sigiloso'],
    ['Government/Top Secret', 'Governamental/Sigiloso'],
    ['Communications', 'Comunicações'],
    ['Resupply', 'Reabastecimento'],
    ['Human Exploration', 'Exploração humana'],
    ['Dedicated Rideshare', 'Compartilhamento de carga dedicado'],
    ['Test Flight', 'Voo de teste'],
  ])('%s → %s', (type, label) => {
    expect(getMissionTypeLabel(type)).toBe(label);
  });

  it('tipo desconhecido mostra o texto original', () => {
    expect(getMissionTypeLabel('Asteroid Mining')).toBe('Asteroid Mining');
  });
});
