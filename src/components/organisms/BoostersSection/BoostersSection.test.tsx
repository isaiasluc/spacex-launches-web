import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Booster } from '../../../api/types';
import { launchDetail } from '../../../test/fixtures';
import { BoostersSection } from './BoostersSection';

const core: Booster = launchDetail.boosters[0]!;

describe('BoostersSection', () => {
  it('mostra o booster, o voo e o pouso de um lançamento futuro', () => {
    render(<BoostersSection boosters={[core]} />);

    expect(screen.getByRole('heading', { name: 'Booster e pouso' })).toBeInTheDocument();
    expect(screen.getByText('B1081')).toBeInTheDocument();
    expect(screen.getByText('12º voo · reutilizado')).toBeInTheDocument();
    expect(screen.getByText('Pouso: Of Course I Still Love You (OCISLY)')).toBeInTheDocument();
    expect(screen.getByText('Autonomous Spaceport Drone Ship · 574 km da plataforma')).toBeInTheDocument();
    expect(screen.getByText('Resultado após o lançamento')).toBeInTheDocument();
  });

  it('mostra o resultado do pouso depois do lançamento', () => {
    const { rerender } = render(<BoostersSection boosters={[{ ...core, landing: { ...core.landing!, success: true } }]} />);
    expect(screen.getByText('Pousou')).toHaveClass('bg-success-bg');

    rerender(<BoostersSection boosters={[{ ...core, landing: { ...core.landing!, success: false } }]} />);
    expect(screen.getByText('Pouso falhou')).toHaveClass('bg-danger-bg');
  });

  it('booster descartável: "Sem tentativa de pouso"', () => {
    render(<BoostersSection boosters={[{ ...core, reused: false, flightNumber: 1, landing: { ...core.landing!, attempt: false } }]} />);

    expect(screen.getByText('1º voo · novo')).toBeInTheDocument();
    expect(screen.getAllByText('Sem tentativa de pouso')).toHaveLength(2);
    expect(screen.queryByText(/OCISLY/)).not.toBeInTheDocument();
  });

  it('Falcon Heavy: lista os três boosters com título no plural', () => {
    const boosters = ['B1072', 'B1064', 'B1065'].map((serialNumber) => ({ ...core, serialNumber }));
    render(<BoostersSection boosters={boosters} />);

    expect(screen.getByRole('heading', { name: 'Boosters e pousos' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('avisa quando não há booster informado', () => {
    render(<BoostersSection boosters={[]} />);

    expect(screen.getByText('A fonte dos dados não informa o booster deste lançamento.')).toBeInTheDocument();
  });
});
