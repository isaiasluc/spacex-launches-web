import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../api/errors';
import { upcomingLaunches } from '../../../test/fixtures';
import { NextLaunchHero, type NextLaunchHeroProps } from './NextLaunchHero';

const now = new Date('2026-12-10T17:46:00Z');
const nrol = upcomingLaunches[0]!;

function renderHero(props: Partial<NextLaunchHeroProps> = {}) {
  return render(
    <MemoryRouter>
      <NextLaunchHero launch={nrol} timeZone="America/Sao_Paulo" now={now} {...props} />
    </MemoryRouter>,
  );
}

describe('NextLaunchHero', () => {
  it('mostra nome, status, data, tempo restante, local e órbita', () => {
    renderHero();

    expect(screen.getByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | NROL-105' })).toBeInTheDocument();
    expect(screen.getByText('A confirmar')).toBeInTheDocument();
    expect(screen.getByText('12 dez · 21:20')).toBeInTheDocument();
    expect(screen.getByText('2d 6h 34min')).toBeInTheDocument();
    expect(screen.getByText('Vandenberg SFB')).toBeInTheDocument();
    expect(screen.getByText('Polar Orbit')).toBeInTheDocument();
  });

  it('"Ver detalhes" leva ao detalhe do lançamento', () => {
    renderHero();

    expect(screen.getByRole('link', { name: 'Ver detalhes' })).toHaveAttribute('href', `/launches/${nrol.id}`);
  });

  it('mostra "Ao vivo" quando a transmissão está no ar', () => {
    renderHero({ launch: { ...nrol, webcast: { live: true, urls: [] } } });

    expect(screen.getByText('Ao vivo')).toBeInTheDocument();
  });

  it('usa "A definir" quando faltam dados', () => {
    renderHero({ launch: { ...nrol, date: null, mission: null, launchpad: null } });

    expect(screen.getAllByText('A definir')).toHaveLength(3);
    expect(screen.getByText('Data a definir')).toBeInTheDocument();
  });

  it('mostra o esqueleto enquanto carrega', () => {
    renderHero({ launch: undefined, isPending: true });

    expect(screen.getByLabelText('Carregando o próximo lançamento')).toHaveAttribute('aria-busy', 'true');
  });

  it('mostra o erro com "Tentar de novo"', async () => {
    const onRetry = vi.fn();
    renderHero({ launch: undefined, error: new ApiError('x', 503, 'UPSTREAM_RATE_LIMITED'), onRetry });

    expect(screen.getByRole('alert')).toHaveTextContent('A fonte dos dados está ocupada agora.');
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('avisa quando não há lançamento futuro', () => {
    renderHero({ launch: undefined });

    expect(screen.getByText('Nenhum lançamento futuro programado no momento.')).toBeInTheDocument();
  });
});
