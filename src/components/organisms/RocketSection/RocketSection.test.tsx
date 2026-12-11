import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { launchDetail } from '../../../test/fixtures';
import { RocketSection } from './RocketSection';

const rocket = launchDetail.rocketDetails;

describe('RocketSection', () => {
  it('mostra nome, fabricante e se é reutilizável', () => {
    render(<RocketSection rocket={rocket} />);

    expect(screen.getByRole('region', { name: 'Foguete' })).toHaveTextContent('Falcon 9 Block 5 · SpaceX · reutilizável');
  });

  it('mostra os números com unidade, em pt-BR', () => {
    render(<RocketSection rocket={rocket} />);

    const value = (label: string) => within(screen.getByText(label).parentElement!).getByRole('definition').textContent;
    expect(value('Altura')).toBe('70 m');
    expect(value('Diâmetro')).toBe('3,65 m');
    expect(value('Massa')).toBe('549 t');
    expect(value('Carga para LEO')).toBe('22.800 kg');
    expect(value('Carga para GTO')).toBe('8.300 kg');
    expect(value('Custo')).toBe('US$ 52 mi');
  });

  it('mostra a data do primeiro voo sem cair no dia anterior por causa do fuso', () => {
    render(<RocketSection rocket={rocket} />);

    expect(screen.getByText(/Primeiro voo em 11 mai 2018\./)).toBeInTheDocument();
  });

  it('tem link para a Wikipédia', () => {
    render(<RocketSection rocket={rocket} />);

    expect(screen.getByRole('link', { name: 'Ver na Wikipédia, abre em nova aba' })).toHaveAttribute(
      'href',
      'https://en.wikipedia.org/wiki/Falcon_9',
    );
  });

  it('mostra "—" nos números que faltam', () => {
    render(<RocketSection rocket={{ ...rocket, launchCostUsd: null, gtoCapacityKg: null }} />);

    expect(screen.getAllByText('—')).toHaveLength(2);
  });

  it('avisa quando não há dados do foguete', () => {
    render(<RocketSection rocket={null} />);

    expect(screen.getByText('A fonte dos dados não informa detalhes deste foguete.')).toBeInTheDocument();
  });
});
