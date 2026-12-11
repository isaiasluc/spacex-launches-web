import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../api/client';
import { ApiError } from '../../api/errors';
import type { LaunchList } from '../../api/types';
import { upcomingList } from '../../test/fixtures';
import { createQueryWrapper } from '../../test/render';
import { HomePage } from './HomePage';

afterEach(() => {
  vi.restoreAllMocks();
});

function renderPage() {
  const { Wrapper } = createQueryWrapper();
  return render(
    <Wrapper>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </Wrapper>,
  );
}

const upcomingSection = () => screen.getByRole('region', { name: 'Próximos lançamentos' });

describe('HomePage (próximos)', () => {
  it('mostra o 1º lançamento no destaque e o resto na grade, com uma requisição', async () => {
    const getLaunches = vi.spyOn(api, 'getLaunches').mockResolvedValue(upcomingList);
    renderPage();

    expect(await screen.findByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | NROL-105' })).toBeInTheDocument();

    const grid = upcomingSection();
    expect(within(grid).getAllByRole('listitem')).toHaveLength(1);
    expect(within(grid).getByRole('heading', { name: 'Exemplo' })).toBeInTheDocument();
    // o próximo não se repete na grade
    expect(within(grid).queryByText('NROL-105')).not.toBeInTheDocument();

    expect(getLaunches).toHaveBeenCalledTimes(1);
    expect(getLaunches).toHaveBeenCalledWith('upcoming', {}, expect.anything());
  });

  it('mostra esqueletos no destaque e na grade enquanto carrega', () => {
    vi.spyOn(api, 'getLaunches').mockReturnValue(new Promise(() => {}));
    renderPage();

    expect(screen.getByLabelText('Carregando o próximo lançamento')).toBeInTheDocument();
    expect(screen.getByLabelText('Carregando próximos lançamentos')).toBeInTheDocument();
  });

  it('em erro, mostra a mensagem uma vez só (no destaque) e esconde a grade', async () => {
    vi.spyOn(api, 'getLaunches').mockRejectedValue(new ApiError('LL2 fora', 502, 'UPSTREAM_ERROR'));
    renderPage();

    const alerts = await screen.findAllByRole('alert');
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toHaveTextContent('Não foi possível buscar os lançamentos agora.');
    expect(screen.queryByRole('region', { name: 'Próximos lançamentos' })).not.toBeInTheDocument();
  });

  it('"Tentar de novo" busca outra vez e mostra os dados quando a API volta', async () => {
    const getLaunches = vi
      .spyOn(api, 'getLaunches')
      .mockRejectedValueOnce(new ApiError('LL2 fora', 502, 'UPSTREAM_ERROR'))
      .mockRejectedValueOnce(new ApiError('LL2 fora', 502, 'UPSTREAM_ERROR')) // a nova tentativa automática
      .mockResolvedValue(upcomingList);
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | NROL-105' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(getLaunches).toHaveBeenCalledTimes(3);
  });

  it('avisa quando a API devolveu dados antigos (stale)', async () => {
    const stale: LaunchList = { ...upcomingList, meta: { ...upcomingList.meta, stale: true } };
    vi.spyOn(api, 'getLaunches').mockResolvedValue(stale);
    renderPage();

    expect(await screen.findByRole('status')).toHaveTextContent('A fonte dos dados está fora do ar no momento.');
  });

  it('não mostra aviso com dados atualizados', async () => {
    vi.spyOn(api, 'getLaunches').mockResolvedValue(upcomingList);
    renderPage();

    await screen.findByRole('heading', { level: 1 });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('com só um lançamento, a grade avisa que não há outros', async () => {
    vi.spyOn(api, 'getLaunches').mockResolvedValue({ data: [upcomingList.data[0]!], meta: { ...upcomingList.meta, count: 1 } });
    renderPage();

    await screen.findByRole('heading', { level: 1 });
    expect(within(upcomingSection()).getByText('Nenhum outro lançamento programado por enquanto.')).toBeInTheDocument();
  });

  it('sem nenhum lançamento, o destaque avisa e a grade não aparece', async () => {
    vi.spyOn(api, 'getLaunches').mockResolvedValue({ data: [], meta: { ...upcomingList.meta, count: 0 } });
    renderPage();

    expect(await screen.findByText('Nenhum lançamento futuro programado no momento.')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Próximos lançamentos' })).not.toBeInTheDocument());
  });
});
