import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusBadge } from './StatusBadge';

describe('StatusBadge', () => {
  it('mostra o status em português com o tom certo', () => {
    render(<StatusBadge status={{ name: 'Launch Successful', abbrev: 'Success' }} />);

    const badge = screen.getByText('Sucesso').closest('span');
    expect(badge).toHaveClass('bg-success-bg', 'text-success-fg');
  });

  it('usa tom de alerta para "Data a confirmar"', () => {
    render(<StatusBadge status={{ name: 'To Be Confirmed', abbrev: 'TBC' }} />);

    expect(screen.getByText('Data a confirmar').closest('span')).toHaveClass('bg-warning-bg');
  });

  it('é lido como "Status: ..." por leitores de tela', () => {
    render(<StatusBadge status={{ name: 'Launch Failure', abbrev: 'Failure' }} />);

    expect(screen.getByText('Status:')).toHaveClass('sr-only');
    expect(screen.getByText('Falha').closest('span')).toHaveClass('bg-danger-bg');
  });
});
