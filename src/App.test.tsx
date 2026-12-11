import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './api/client';
import { App } from './App';
import { launchDetailResponse, pastList, upcomingList } from './test/fixtures';
import { createQueryWrapper } from './test/render';

afterEach(() => {
  vi.restoreAllMocks();
});

function renderAt(path: string) {
  vi.spyOn(api, 'getLaunches').mockImplementation(async (kind) => (kind === 'upcoming' ? upcomingList : pastList));
  vi.spyOn(api, 'getLaunch').mockResolvedValue(launchDetailResponse);
  const { Wrapper } = createQueryWrapper();
  return render(
    <Wrapper>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </Wrapper>,
  );
}

describe('App', () => {
  it('a rota / mostra a página Próximos dentro do layout', async () => {
    renderAt('/');

    expect(screen.getByRole('link', { name: 'SpaceX Launches' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | NROL-105' })).toBeInTheDocument();
  });

  it('a rota /past mostra a página Passados', async () => {
    renderAt('/past');

    expect(await screen.findByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | Starlink Group 10-30' })).toBeInTheDocument();
    expect(screen.getByText('Último lançamento')).toBeInTheDocument();
  });

  it('o menu troca entre as duas páginas', async () => {
    renderAt('/');
    await screen.findByText('Próximo lançamento');

    await userEvent.click(screen.getByRole('link', { name: 'Passados' }));
    expect(await screen.findByText('Último lançamento')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Passados' })).toHaveAttribute('aria-current', 'page');

    await userEvent.click(screen.getByRole('link', { name: 'Próximos' }));
    expect(await screen.findByText('Próximo lançamento')).toBeInTheDocument();
  });

  it('a rota /launches/:id mostra a página de detalhes', async () => {
    renderAt(`/launches/${launchDetailResponse.data.id}`);

    expect(await screen.findByRole('region', { name: 'Foguete' })).toBeInTheDocument();
  });

  it('do cartão de um lançamento para o detalhe, e "Voltar" de volta para a lista', async () => {
    renderAt('/past');
    await screen.findByText('Último lançamento');

    await userEvent.click(screen.getByRole('link', { name: 'Ver detalhes' }));
    expect(await screen.findByRole('region', { name: 'Foguete' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Voltar para os lançamentos' }));
    expect(await screen.findByText('Último lançamento')).toBeInTheDocument();
  });

  it('rota desconhecida mostra "Página não encontrada"', () => {
    renderAt('/nao-existe');

    expect(screen.getByRole('heading', { level: 1, name: 'Página não encontrada' })).toBeInTheDocument();
  });
});
