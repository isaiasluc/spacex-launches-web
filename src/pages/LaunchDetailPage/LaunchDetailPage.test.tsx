import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../api/client';
import { ApiError } from '../../api/errors';
import { launchDetailResponse } from '../../test/fixtures';
import { createQueryWrapper } from '../../test/render';
import { LaunchDetailPage } from './LaunchDetailPage';

const ID = launchDetailResponse.data.id;

afterEach(() => {
  vi.restoreAllMocks();
});

function renderPage(id = ID) {
  const { Wrapper } = createQueryWrapper();
  return render(
    <Wrapper>
      <MemoryRouter initialEntries={[`/launches/${id}`]}>
        <Routes>
          <Route path="/launches/:id" element={<LaunchDetailPage />} />
          <Route path="/" element={<p>Página Próximos</p>} />
        </Routes>
      </MemoryRouter>
    </Wrapper>,
  );
}

describe('LaunchDetailPage', () => {
  it('busca o lançamento pelo id da URL e mostra cabeçalho, seções e resumo', async () => {
    const getLaunch = vi.spyOn(api, 'getLaunch').mockResolvedValue(launchDetailResponse);
    renderPage();

    expect(await screen.findByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | USSF-xxx ("TH-4")' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Foguete' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Booster e pouso' })).toHaveTextContent('OCISLY');
    expect(within(screen.getByRole('complementary', { name: 'Resumo do lançamento' })).getByText('Data prevista')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar para os lançamentos' })).toBeInTheDocument();

    expect(getLaunch).toHaveBeenCalledWith(ID, { signal: expect.any(AbortSignal) });
  });

  it('coloca o nome do lançamento no título da aba', async () => {
    vi.spyOn(api, 'getLaunch').mockResolvedValue(launchDetailResponse);
    renderPage();

    await screen.findByRole('heading', { level: 1 });
    await waitFor(() => expect(document.title).toBe('Falcon 9 Block 5 | USSF-xxx ("TH-4") · SpaceX Launches'));
  });

  it('mostra o esqueleto (e o "Voltar") enquanto carrega', () => {
    vi.spyOn(api, 'getLaunch').mockReturnValue(new Promise(() => {}));
    renderPage();

    expect(screen.getByLabelText('Carregando o lançamento')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar para os lançamentos' })).toBeInTheDocument();
  });

  it.each([
    ['404 (não existe ou não é da SpaceX)', new ApiError('não encontrado', 404, 'NOT_FOUND')],
    ['400 (id inválido)', new ApiError('id deve ser um UUID', 400, 'VALIDATION_ERROR')],
  ])('%s: mostra "não encontrado" com saída para a lista, sem "Tentar de novo"', async (_label, error) => {
    vi.spyOn(api, 'getLaunch').mockRejectedValue(error);
    renderPage();

    expect(await screen.findByRole('heading', { level: 1, name: 'Lançamento não encontrado' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Ver próximos lançamentos' }));
    expect(screen.getByText('Página Próximos')).toBeInTheDocument();
  });

  it('em erro da API (5xx), mostra a mensagem com "Tentar de novo" e se recupera', async () => {
    let attempts = 0;
    vi.spyOn(api, 'getLaunch').mockImplementation(async () => {
      attempts += 1;
      if (attempts <= 2) throw new ApiError('LL2 fora', 502, 'UPSTREAM_ERROR'); // 1ª tentativa + a automática
      return launchDetailResponse;
    });
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível buscar os lançamentos agora.');
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | USSF-xxx ("TH-4")' })).toBeInTheDocument();
    expect(attempts).toBe(3);
  });

  it('avisa quando a API devolveu dados antigos (stale)', async () => {
    vi.spyOn(api, 'getLaunch').mockResolvedValue({ ...launchDetailResponse, meta: { ...launchDetailResponse.meta, stale: true } });
    renderPage();

    expect(await screen.findByRole('status')).toHaveTextContent('A fonte dos dados está fora do ar no momento.');
  });

  it('sem aviso com dados atualizados', async () => {
    vi.spyOn(api, 'getLaunch').mockResolvedValue(launchDetailResponse);
    renderPage();

    await screen.findByRole('heading', { level: 1 });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
