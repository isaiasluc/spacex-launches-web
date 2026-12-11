import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './api/client';
import { App } from './App';
import { upcomingList } from './test/fixtures';
import { createQueryWrapper } from './test/render';

afterEach(() => {
  vi.restoreAllMocks();
});

function renderAt(path: string) {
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
  it('a rota / mostra a página inicial dentro do layout', async () => {
    vi.spyOn(api, 'getLaunches').mockResolvedValue(upcomingList);
    renderAt('/');

    expect(screen.getByRole('link', { name: 'SpaceX Launches' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | NROL-105' })).toBeInTheDocument();
  });

  it('mostra aviso em rota desconhecida', () => {
    renderAt('/nao-existe');

    expect(screen.getByText('Página não encontrada.')).toBeInTheDocument();
  });
});
