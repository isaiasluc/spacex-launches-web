import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { launchDetail, launchDetailWithBooster } from '../../../test/fixtures';
import { BoostersSection } from './BoostersSection';

const core = launchDetailWithBooster.booster;

describe('BoostersSection', () => {
  it('mostra o booster, o voo e o pouso de um lançamento', () => {
    render(<BoostersSection booster={core} />);

    expect(screen.getByRole('heading', { name: 'Booster e pouso' })).toBeInTheDocument();
    expect(screen.getByText('B1097')).toBeInTheDocument();
    expect(screen.getByText('15º voo · reutilizado')).toBeInTheDocument();
    expect(screen.getByText('Pouso: LZ-4')).toBeInTheDocument();
    expect(screen.getByText('RTLS')).toBeInTheDocument();
    expect(screen.getByText('Resultado após o lançamento')).toBeInTheDocument();
  });

  it('booster ainda não definido pela LL2: mostra "—" no número de série', () => {
    render(<BoostersSection booster={launchDetail.booster} />);

    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.getByText('Pouso: OCISLY')).toBeInTheDocument();
  });

  it('mostra o resultado do pouso depois do lançamento', () => {
    const { rerender } = render(<BoostersSection booster={{ ...core, landing: { ...core.landing, success: true } }} />);
    expect(screen.getByText('Pousou')).toHaveClass('bg-success-bg');

    rerender(<BoostersSection booster={{ ...core, landing: { ...core.landing, success: false } }} />);
    expect(screen.getByText('Pouso falhou')).toHaveClass('bg-danger-bg');
  });

  it('booster descartável: "Sem tentativa de pouso"', () => {
    render(<BoostersSection booster={{ ...core, reused: false, flightNumber: 1, landing: { ...core.landing, attempt: false } }} />);

    expect(screen.getByText('1º voo · novo')).toBeInTheDocument();
    expect(screen.getAllByText('Sem tentativa de pouso')).toHaveLength(2);
    expect(screen.queryByText(/LZ-4/)).not.toBeInTheDocument();
  });

  it('avisa quando não há booster informado', () => {
    render(<BoostersSection booster={null} />);

    expect(screen.getByText('A fonte dos dados não informa o booster deste lançamento.')).toBeInTheDocument();
  });
});
