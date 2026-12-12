import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../api/errors';
import { pastLaunches, upcomingLaunches } from '../../../test/fixtures';
import { LaunchHero, type LaunchHeroProps } from './LaunchHero';

const now = new Date('2026-12-10T17:46:00Z');
const th4 = upcomingLaunches[0]!;
const nrol132 = pastLaunches[0]!;

function renderHero(props: Partial<LaunchHeroProps> = {}) {
  return render(
    <MemoryRouter>
      <LaunchHero kind="upcoming" launch={th4} timeZone="America/Sao_Paulo" now={now} {...props} />
    </MemoryRouter>,
  );
}

describe('LaunchHero', () => {
  describe('próximo lançamento', () => {
    it('mostra nome, status, data, "Faltam", local e órbita', () => {
      renderHero();

      expect(screen.getByText('Próximo lançamento')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | USSF-xxx ("TH-4")' })).toBeInTheDocument();
      expect(screen.getByText('Data a confirmar')).toBeInTheDocument();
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
      renderHero({ kind: 'past', launch: nrol132 });

      expect(screen.getByText('Último lançamento')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | NROL-132' })).toBeInTheDocument();
      expect(screen.getByText('Sucesso')).toBeInTheDocument();
      expect(screen.getByText('Há')).toBeInTheDocument();
      expect(screen.getByText('4d 20h 46min')).toBeInTheDocument();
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

    expect(screen.getByRole('link', { name: 'Ver detalhes' })).toHaveAttribute('href', `/launches/${th4.id}`);
  });

  describe('teste A/B da foto (showImage)', () => {
    it('por padrão mostra a foto do lançamento (variante control)', () => {
      const { container } = renderHero();

      expect(container.querySelector('img')).toHaveAttribute('src', th4.image!.url);
    });

    it('com showImage={false} não mostra a foto e mantém o resto (variante test)', () => {
      const { container } = renderHero({ showImage: false });

      expect(container.querySelector('img')).not.toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | USSF-xxx ("TH-4")' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Ver detalhes' })).toBeInTheDocument();
    });

    it('o esqueleto também fica sem o bloco da foto', () => {
      // Com foto, o esqueleto tem 2 blocos (foto + texto). Sem foto, só o do texto.
      const { unmount } = renderHero({ launch: undefined, isPending: true });
      expect(screen.getByLabelText('Carregando o próximo lançamento').childElementCount).toBe(2);
      unmount();

      renderHero({ launch: undefined, isPending: true, showImage: false });
      expect(screen.getByLabelText('Carregando o próximo lançamento').childElementCount).toBe(1);
    });

    it('avisa o clique em "Ver detalhes" (conversão do teste)', async () => {
      const onDetailsClick = vi.fn();
      renderHero({ onDetailsClick });

      await userEvent.click(screen.getByRole('link', { name: 'Ver detalhes' }));
      expect(onDetailsClick).toHaveBeenCalledOnce();
    });
  });

  it('mostra "Ao vivo" quando a transmissão está no ar', () => {
    renderHero({ launch: { ...th4, webcastLive: true } });

    expect(screen.getByText('Ao vivo')).toBeInTheDocument();
  });

  it('sem horário definido, mostra o período e a precisão no lugar da contagem', () => {
    renderHero({ launch: { ...th4, date: '2026-12-31T00:00:00Z', datePrecision: 'Month' } });

    expect(screen.getByText('dez 2026')).toBeInTheDocument();
    expect(screen.getByText('Precisão')).toBeInTheDocument();
    expect(screen.getByText('mês')).toBeInTheDocument();
    expect(screen.queryByText('Faltam')).not.toBeInTheDocument();
  });

  it('usa "A definir" quando a LL2 não informa a órbita', () => {
    renderHero({ launch: { ...th4, mission: null } });

    expect(screen.getAllByText('A definir')).toHaveLength(1);
  });

  it('mostra o erro com "Tentar de novo"', async () => {
    const onRetry = vi.fn();
    renderHero({ launch: undefined, error: new ApiError('x', 503, 'UPSTREAM_RATE_LIMITED'), onRetry });

    expect(screen.getByRole('alert')).toHaveTextContent('A fonte dos dados está ocupada agora.');
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
