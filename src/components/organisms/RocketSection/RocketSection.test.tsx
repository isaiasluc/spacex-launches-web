import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { RocketSpecs } from '../../../api/types';
import { launchDetail } from '../../../test/fixtures';
import { RocketSection } from './RocketSection';

const specs: RocketSpecs = launchDetail.rocketSpecs;
const emptySpecs: RocketSpecs = {
  description: null,
  reusable: null,
  lengthM: null,
  diameterM: null,
  launchMassT: null,
  thrustKN: null,
  leoCapacityKg: null,
  gtoCapacityKg: null,
};

describe('RocketSection', () => {
  it('mostra o nome e se é reutilizável', () => {
    render(<RocketSection name="Falcon 9 Block 5" specs={specs} />);

    expect(screen.getByRole('region', { name: 'Foguete' })).toHaveTextContent('Falcon 9 Block 5 · reutilizável');
  });

  it('mostra os números com unidade, em pt-BR', () => {
    render(<RocketSection name="Falcon 9 Block 5" specs={specs} />);

    const value = (label: string) => within(screen.getByText(label).parentElement!).getByRole('definition').textContent;
    expect(value('Altura')).toBe('70 m');
    expect(value('Diâmetro')).toBe('3,65 m');
    expect(value('Massa')).toBe('549 t');
    expect(value('Empuxo')).toBe('7.607 kN');
    expect(value('Carga para LEO')).toBe('22.800 kg');
    expect(value('Carga para GTO')).toBe('8.300 kg');
  });

  it('mostra a descrição do foguete', () => {
    render(<RocketSection name="Falcon 9 Block 5" specs={specs} />);

    expect(screen.getByText(/Falcon 9 is a two-stage rocket/)).toBeInTheDocument();
  });

  it('mostra "—" nos números que faltam', () => {
    render(<RocketSection name="Falcon 9 Block 5" specs={{ ...specs, thrustKN: null, gtoCapacityKg: null }} />);

    expect(screen.getAllByText('—')).toHaveLength(2);
  });

  it('avisa quando a LL2 não informa nada do foguete', () => {
    render(<RocketSection name="Starship V3" specs={emptySpecs} />);

    expect(screen.getByText('A fonte dos dados não informa detalhes deste foguete.')).toBeInTheDocument();
  });
});
