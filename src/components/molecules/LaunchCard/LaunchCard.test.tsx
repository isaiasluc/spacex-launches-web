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
  const [th4, griffin] = upcomingLaunches;

  it('mostra missão, foguete, local, data e status', () => {
    renderCard({ launch: th4! });

    expect(screen.getByRole('heading', { name: 'USSF-xxx ("TH-4")' })).toBeInTheDocument();
    expect(screen.getByText('Falcon 9 Block 5 · Vandenberg SFB')).toBeInTheDocument();
    expect(screen.getByText(/12 dez(?: 2026)? · 21:20/)).toHaveAttribute('datetime', '2026-12-13T00:20:00Z');
    expect(screen.getByText('Data a confirmar')).toBeInTheDocument();
  });

  it('o cartão inteiro leva ao detalhe', () => {
    renderCard({ launch: th4! });

    expect(screen.getByRole('link')).toHaveAttribute('href', `/launches/${th4!.id}`);
  });

  it('usa o nome da missão como título e o primeiro trecho do local', () => {
    renderCard({ launch: griffin! });

    expect(screen.getByRole('heading', { name: 'Griffin Mission One' })).toBeInTheDocument();
    expect(screen.getByText('Falcon Heavy · Kennedy Space Center')).toBeInTheDocument();
    expect(screen.getByText('Data a definir')).toBeInTheDocument();
    // Precisão de dia: sem hora e sem cair em 05 jan pelo fuso.
    expect(screen.getByText('06 jan 2027')).toHaveAttribute('datetime', '2027-01-06T00:00:00Z');
  });

  it('destaca a data em azul nos próximos e em cinza nos passados', () => {
    const { unmount } = renderCard({ launch: th4!, variant: 'upcoming' });
    expect(screen.getByText(/21:20/)).toHaveClass('text-primary');
    unmount();

    renderCard({ launch: pastLaunches[0]!, variant: 'past' });
    expect(screen.getByText(/18:00/)).toHaveClass('text-ink-muted');
    expect(screen.getByText('Sucesso')).toBeInTheDocument();
  });
});
