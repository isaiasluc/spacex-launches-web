import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './api/client';
import { App } from './App';
import { pastList, upcomingList } from './test/fixtures';
import { createQueryWrapper } from './test/render';

afterEach(() => {
  vi.restoreAllMocks();
});

function renderAt(path: string) {
  vi.spyOn(api, 'getLaunches').mockImplementation(async (kind) => (kind === 'upcoming' ? upcomingList : pastList));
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

  it('mostra aviso em rota desconhecida', () => {
    renderAt('/nao-existe');

    expect(screen.getByText('Página não encontrada.')).toBeInTheDocument();
  });
});
