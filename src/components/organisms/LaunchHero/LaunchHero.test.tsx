import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../api/errors';
import { pastLaunches, upcomingLaunches } from '../../../test/fixtures';
import { LaunchHero, type LaunchHeroProps } from './LaunchHero';

const now = new Date('2026-12-10T17:46:00Z');
const nrol = upcomingLaunches[0]!;
const starlink = pastLaunches[0]!;

function renderHero(props: Partial<LaunchHeroProps> = {}) {
  return render(
    <MemoryRouter>
      <LaunchHero kind="upcoming" launch={nrol} timeZone="America/Sao_Paulo" now={now} {...props} />
    </MemoryRouter>,
  );
}

describe('LaunchHero', () => {
  describe('próximo lançamento', () => {
    it('mostra nome, status, data, "Faltam", local e órbita', () => {
      renderHero();

      expect(screen.getByText('Próximo lançamento')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | NROL-105' })).toBeInTheDocument();
      expect(screen.getByText('A confirmar')).toBeInTheDocument();
      expect(screen.getByText('12 dez · 21:20')).toBeInTheDocument();
      expect(screen.getByText('Faltam')).toBeInTheDocument();
      expect(screen.getByText('2d 6h 34min')).toBeInTheDocument();
      expect(screen.getByText('Vandenberg SFB')).toBeInTheDocument();
      expect(screen.getByText('Polar Orbit')).toBeInTheDocument();
    });

    it('avisa quando não há lançamento futuro', () => {
      renderHero({ launch: undefined });

      expect(screen.getByText('Nenhum lançamento futuro programado no momento.')).toBeInTheDocument();
    });

    it('mostra o esqueleto enquanto carrega', () => {
      renderHero({ launch: undefined, isPending: true });

      expect(screen.getByLabelText('Carregando o próximo lançamento')).toHaveAttribute('aria-busy', 'true');
    });
  });

  describe('último lançamento', () => {
    it('mostra "Último lançamento" e há quanto tempo foi', () => {
      renderHero({ kind: 'past', launch: starlink });

      expect(screen.getByText('Último lançamento')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | Starlink Group 10-30' })).toBeInTheDocument();
      expect(screen.getByText('Sucesso')).toBeInTheDocument();
      expect(screen.getByText('Há')).toBeInTheDocument();
      expect(screen.getByText('2d 15h 36min')).toBeInTheDocument();
      expect(screen.queryByText('Faltam')).not.toBeInTheDocument();
    });

    it('avisa quando não há lançamento passado', () => {
      renderHero({ kind: 'past', launch: undefined });

      expect(screen.getByText('Nenhum lançamento passado encontrado.')).toBeInTheDocument();
    });

    it('mostra o esqueleto enquanto carrega', () => {
      renderHero({ kind: 'past', launch: undefined, isPending: true });

      expect(screen.getByLabelText('Carregando o último lançamento')).toBeInTheDocument();
    });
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

  it('mostra o erro com "Tentar de novo"', async () => {
    const onRetry = vi.fn();
    renderHero({ launch: undefined, error: new ApiError('x', 503, 'UPSTREAM_RATE_LIMITED'), onRetry });

    expect(screen.getByRole('alert')).toHaveTextContent('A fonte dos dados está ocupada agora.');
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
