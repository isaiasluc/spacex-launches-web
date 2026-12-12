import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { Launch } from '../../../api/types';
import { ApiError } from '../../../api/errors';
import { pastLaunches } from '../../../test/fixtures';
import { LaunchGridSection, type LaunchGridSectionProps } from './LaunchGridSection';

/** 5 lançamentos distintos a partir do exemplo. */
const fiveLaunches: Launch[] = Array.from({ length: 5 }, (_, i) => ({
  ...pastLaunches[0]!,
  id: `id-${i}`,
  name: `Falcon 9 | Missão ${i + 1}`,
  mission: null,
}));

function renderSection(props: Partial<LaunchGridSectionProps> = {}) {
  return render(
    <MemoryRouter>
      <LaunchGridSection title="Lançamentos passados" variant="past" launches={fiveLaunches} timeZone="America/Sao_Paulo" {...props} />
    </MemoryRouter>,
  );
}

describe('LaunchGridSection', () => {
  it('mostra o título e os 3 primeiros cartões', () => {
    renderSection();

    expect(screen.getByRole('heading', { level: 2, name: 'Lançamentos passados' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('"Ver mais (5)" abre o resto e "Mostrar menos" fecha', async () => {
    renderSection();

    const toggle = screen.getByRole('button', { name: 'Ver mais (5)' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(toggle);
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(screen.getByRole('button', { name: 'Mostrar menos' })).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(screen.getByRole('button', { name: 'Mostrar menos' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('não mostra "Ver mais (N)" quando cabe tudo', () => {
    renderSection({ launches: fiveLaunches.slice(0, 2) });

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('respeita initialCount', () => {
    renderSection({ initialCount: 4 });

    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    expect(screen.getByRole('button', { name: 'Ver mais (5)' })).toBeInTheDocument();
  });

  it('cada cartão leva ao seu detalhe', () => {
    renderSection();

    const first = screen.getAllByRole('listitem')[0]!;
    expect(within(first).getByRole('link')).toHaveAttribute('href', '/launches/id-0');
  });

  it('mostra esqueletos enquanto carrega, sem "Ver mais (N)"', () => {
    renderSection({ launches: undefined, isPending: true });

    const loading = screen.getByLabelText('Carregando lançamentos passados');
    expect(loading).toHaveAttribute('aria-busy', 'true');
    expect(loading.children).toHaveLength(3);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('mostra o erro com "Tentar de novo"', () => {
    renderSection({ launches: undefined, error: new ApiError('x', 0, 'NETWORK_ERROR'), onRetry: () => {} });

    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível falar com o servidor.');
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
  });

  describe('"Ver mais" (próximas páginas)', () => {
    it('"Ver mais (N)" conta o total da API, e o "Ver mais" do fim da grade aberta busca a página seguinte', async () => {
      const onLoadMore = vi.fn();
      renderSection({ total: 30, hasMore: true, onLoadMore });

      await userEvent.click(screen.getByRole('button', { name: 'Ver mais (30)' }));

      expect(screen.getAllByRole('listitem')).toHaveLength(5);
      expect(screen.getByText('Mostrando 5 de 30')).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Ver mais' }));
      expect(onLoadMore).toHaveBeenCalledTimes(1);
    });

    it('com a grade fechada, não mostra "Ver mais"', () => {
      renderSection({ total: 30, hasMore: true, onLoadMore: () => {} });

      expect(screen.queryByRole('button', { name: 'Ver mais' })).not.toBeInTheDocument();
    });

    it('enquanto busca, o botão fica desabilitado', async () => {
      renderSection({ total: 30, hasMore: true, onLoadMore: () => {}, isLoadingMore: true });
      await userEvent.click(screen.getByRole('button', { name: 'Ver mais (30)' }));

      expect(screen.getByRole('button', { name: 'Carregando…' })).toBeDisabled();
      expect(screen.getByRole('list')).toHaveAttribute('aria-busy', 'true');
    });

    it('se a busca falha, mantém os cartões e mostra o erro com "Tentar de novo"', async () => {
      const onLoadMore = vi.fn();
      renderSection({
        total: 30,
        hasMore: true,
        onLoadMore,
        loadMoreError: new ApiError('x', 503, 'UPSTREAM_RATE_LIMITED', { retryAfterSeconds: 120 }),
      });
      await userEvent.click(screen.getByRole('button', { name: 'Ver mais (30)' }));

      expect(screen.getAllByRole('listitem')).toHaveLength(5);
      expect(screen.getByRole('alert')).toHaveTextContent('Tente de novo em 2 minutos.');
      await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
      expect(onLoadMore).toHaveBeenCalledTimes(1);
    });

    it('sem mais páginas, não mostra "Ver mais" nem a contagem', async () => {
      renderSection({ total: 5, hasMore: false, onLoadMore: () => {} });
      await userEvent.click(screen.getByRole('button', { name: 'Ver mais (5)' }));

      expect(screen.queryByRole('button', { name: 'Ver mais' })).not.toBeInTheDocument();
      expect(screen.queryByText(/Mostrando/)).not.toBeInTheDocument();
    });
  });

  it('mostra a mensagem de lista vazia', () => {
    renderSection({ launches: [], emptyMessage: 'Nenhum lançamento passado.' });

    expect(screen.getByText('Nenhum lançamento passado.')).toBeInTheDocument();
  });
});
