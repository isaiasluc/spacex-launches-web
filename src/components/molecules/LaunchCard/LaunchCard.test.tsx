import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { pastLaunches, upcomingLaunches } from '../../../test/fixtures';
import { LaunchCard, type LaunchCardProps } from './LaunchCard';

function renderCard(props: LaunchCardProps) {
  return render(
    <MemoryRouter>
      <LaunchCard timeZone="America/Sao_Paulo" {...props} />
    </MemoryRouter>,
  );
}

describe('LaunchCard', () => {
  const [nrol, heavy] = upcomingLaunches;

  it('mostra missão, foguete, local, data e status', () => {
    renderCard({ launch: nrol! });

    expect(screen.getByRole('heading', { name: 'NROL-105' })).toBeInTheDocument();
    expect(screen.getByText('Falcon 9 Block 5 · Vandenberg SFB')).toBeInTheDocument();
    expect(screen.getByText(/12 dez(?: 2026)? · 21:20/)).toHaveAttribute('datetime', '2026-12-13T00:20:00Z');
    expect(screen.getByText('A confirmar')).toBeInTheDocument();
  });

  it('o cartão inteiro leva ao detalhe', () => {
    renderCard({ launch: nrol! });

    expect(screen.getByRole('link')).toHaveAttribute('href', `/launches/${nrol!.id}`);
  });

  it('funciona sem missão nem plataforma', () => {
    renderCard({ launch: heavy! });

    expect(screen.getByRole('heading', { name: 'Exemplo' })).toBeInTheDocument();
    expect(screen.getByText('Falcon Heavy')).toBeInTheDocument();
    expect(screen.getByText('Indefinido')).toBeInTheDocument();
  });

  it('destaca a data em azul nos próximos e em cinza nos passados', () => {
    const { unmount } = renderCard({ launch: nrol!, variant: 'upcoming' });
    expect(screen.getByText(/21:20/)).toHaveClass('text-primary');
    unmount();

    renderCard({ launch: pastLaunches[0]!, variant: 'past' });
    expect(screen.getByText(/23:10/)).toHaveClass('text-ink-muted');
    expect(screen.getByText('Sucesso')).toBeInTheDocument();
  });
});
