import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProbabilityMeter } from './ProbabilityMeter';

describe('ProbabilityMeter', () => {
  it('expõe o valor como medidor acessível e mostra a porcentagem', () => {
    render(<ProbabilityMeter value={90} label="Clima favorável" />);

    const meter = screen.getByRole('meter', { name: 'Clima favorável' });
    expect(meter).toHaveAttribute('aria-valuenow', '90');
    expect(meter.firstChild).toHaveStyle({ width: '90%' });
    expect(screen.getByText('90%')).toBeInTheDocument();
  });

  it('limita o valor entre 0 e 100', () => {
    render(<ProbabilityMeter value={130} label="x" />);

    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '100');
  });
});
