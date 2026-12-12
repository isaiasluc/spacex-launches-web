import { useFeatureFlagVariantKey, usePostHog } from '@posthog/react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HERO_DETAILS_CLICKED_EVENT, HERO_IMAGE_FLAG } from '../../analytics/experiments';
import { api } from '../../api/client';
import { ApiError } from '../../api/errors';
import type { LaunchList, LaunchListKind } from '../../api/types';
import { pastList, upcomingList } from '../../test/fixtures';
import { createQueryWrapper } from '../../test/render';
import { LaunchesPage } from './LaunchesPage';

// PostHog falso: a variante e o capture são controlados por cada teste. Sem configurar, fica no control.
vi.mock('@posthog/react', () => ({ useFeatureFlagVariantKey: vi.fn(), usePostHog: vi.fn() }));
const flagMock = vi.mocked(useFeatureFlagVariantKey);
const capture = vi.fn();

beforeEach(() => {
  flagMock.mockReset();
  capture.mockReset();
  vi.mocked(usePostHog).mockReturnValue({ capture } as unknown as ReturnType<typeof usePostHog>);
});

afterEach(() => {
  vi.restoreAllMocks();
});

type Responder = LaunchList | Error | (() => Promise<LaunchList>);

/** Troca o api.getLaunches por uma versão que responde conforme a lista pedida. */
function mockApi({ upcoming = upcomingList, past = pastList }: { upcoming?: Responder; past?: Responder } = {}) {
  const byKind: Record<LaunchListKind, Responder> = { upcoming, past };
  return vi.spyOn(api, 'getLaunches').mockImplementation(async (kind) => {
    const responder = byKind[kind];
    if (responder instanceof Error) throw responder;
    if (typeof responder === 'function') return responder();
    return responder;
  });
}

function renderPage(kind: LaunchListKind) {
  const { Wrapper } = createQueryWrapper();
  return render(
    <Wrapper>
      <MemoryRouter>
        <LaunchesPage kind={kind} />
      </MemoryRouter>
    </Wrapper>,
  );
}

const upstreamError = () => new ApiError('LL2 fora', 502, 'UPSTREAM_ERROR');
const callsFor = (spy: ReturnType<typeof mockApi>, kind: LaunchListKind) => spy.mock.calls.filter(([k]) => k === kind).length;

describe('LaunchesPage', () => {
  describe('Próximos (kind="upcoming")', () => {
    it('mostra o próximo lançamento no destaque e o resto na grade, só com a lista de próximos', async () => {
      const spy = mockApi();
      renderPage('upcoming');

      expect(await screen.findByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | USSF-xxx ("TH-4")' })).toBeInTheDocument();
      expect(screen.getByText('Próximo lançamento')).toBeInTheDocument();

      const grid = screen.getByRole('region', { name: 'Próximos lançamentos' });
      expect(within(grid).getAllByRole('listitem')).toHaveLength(1);
      expect(within(grid).getByRole('heading', { name: 'Griffin Mission One' })).toBeInTheDocument();
      expect(within(grid).queryByText('USSF-xxx ("TH-4")')).not.toBeInTheDocument();

      expect(callsFor(spy, 'upcoming')).toBe(1);
      expect(callsFor(spy, 'past')).toBe(0);
    });

    it('com só um lançamento, a grade avisa que não há outros', async () => {
      mockApi({ upcoming: { data: [upcomingList.data[0]!], meta: { ...upcomingList.meta, total: 1 } } });
      renderPage('upcoming');

      await screen.findByRole('heading', { level: 1 });
      expect(screen.getByText('Nenhum outro lançamento programado por enquanto.')).toBeInTheDocument();
    });

    it('sem nenhum lançamento, o destaque avisa e a grade não aparece', async () => {
      mockApi({ upcoming: { data: [], meta: { ...upcomingList.meta, total: 0 } } });
      renderPage('upcoming');

      expect(await screen.findByText('Nenhum lançamento futuro programado no momento.')).toBeInTheDocument();
      expect(screen.queryByRole('region', { name: 'Próximos lançamentos' })).not.toBeInTheDocument();
    });
  });

  describe('Passados (kind="past")', () => {
    it('mostra o último lançamento no destaque e os anteriores na grade, só com a lista de passados', async () => {
      const spy = mockApi();
      renderPage('past');

      expect(await screen.findByRole('heading', { level: 1, name: 'Falcon 9 Block 5 | NROL-132' })).toBeInTheDocument();
      expect(screen.getByText('Último lançamento')).toBeInTheDocument();
      expect(screen.getByText('Há')).toBeInTheDocument();

      const grid = screen.getByRole('region', { name: 'Lançamentos anteriores' });
      expect(within(grid).getAllByRole('listitem')).toHaveLength(1);
      expect(within(grid).getByRole('heading', { name: 'Exemplo com falha' })).toBeInTheDocument();
      expect(within(grid).getByText('Falha')).toBeInTheDocument();

      expect(callsFor(spy, 'past')).toBe(1);
      expect(callsFor(spy, 'upcoming')).toBe(0);
    });

    it('com só um lançamento, a grade avisa que não há anteriores', async () => {
      mockApi({ past: { data: [pastList.data[0]!], meta: { ...pastList.meta, total: 1 } } });
      renderPage('past');

      await screen.findByRole('heading', { level: 1 });
      expect(screen.getByText('Nenhum lançamento anterior encontrado.')).toBeInTheDocument();
    });

    it('sem nenhum lançamento, o destaque avisa e a grade não aparece', async () => {
      mockApi({ past: { data: [], meta: { ...pastList.meta, total: 0 } } });
      renderPage('past');

      expect(await screen.findByText('Nenhum lançamento passado encontrado.')).toBeInTheDocument();
      expect(screen.queryByRole('region', { name: 'Lançamentos anteriores' })).not.toBeInTheDocument();
    });
  });

  describe('"Ver mais" (página 2 da API)', () => {
    /** 5 passados na página 1 (1 no destaque + 4 na grade) e 2 na página 2. */
    const launchesFrom = (from: number, count: number) =>
      Array.from({ length: count }, (_, i) => ({ ...pastList.data[0]!, id: `id-${from + i}`, name: `Falcon 9 | Missão ${from + i}`, mission: null }));
    const page1: LaunchList = { data: launchesFrom(1, 5), meta: { ...pastList.meta, page: 1, total: 7, hasMore: true } };
    const page2: LaunchList = { data: launchesFrom(6, 2), meta: { ...pastList.meta, page: 2, total: 7, hasMore: false } };

    it('"Ver mais (N)" abre a grade e o "Ver mais" do fim traz a página seguinte', async () => {
      const spy = vi.spyOn(api, 'getLaunches').mockImplementation(async (_kind, params) => (params?.page === 2 ? page2 : page1));
      renderPage('past');

      await userEvent.click(await screen.findByRole('button', { name: 'Ver mais (6)' }));
      const grid = screen.getByRole('region', { name: 'Lançamentos anteriores' });
      expect(within(grid).getAllByRole('listitem')).toHaveLength(4);

      await userEvent.click(within(grid).getByRole('button', { name: 'Ver mais' }));

      await waitFor(() => expect(within(grid).getAllByRole('listitem')).toHaveLength(6));
      expect(within(grid).queryByRole('button', { name: 'Ver mais' })).not.toBeInTheDocument();
      expect(spy).toHaveBeenLastCalledWith('past', { page: 2 }, { signal: expect.any(AbortSignal) });
    });

    it('se a página 2 falha, o destaque e os cartões ficam, e o erro aparece só na grade', async () => {
      vi.spyOn(api, 'getLaunches').mockImplementation(async (_kind, params) => {
        if (params?.page === 2) throw new ApiError('limite', 503, 'UPSTREAM_RATE_LIMITED', { retryAfterSeconds: 60 });
        return page1;
      });
      renderPage('past');

      await userEvent.click(await screen.findByRole('button', { name: 'Ver mais (6)' }));
      const grid = screen.getByRole('region', { name: 'Lançamentos anteriores' });
      await userEvent.click(within(grid).getByRole('button', { name: 'Ver mais' }));

      expect(await within(grid).findByRole('alert')).toHaveTextContent('Tente de novo em 1 minuto.');
      expect(screen.getAllByRole('alert')).toHaveLength(1);
      expect(screen.getByRole('heading', { level: 1, name: 'Falcon 9 | Missão 1' })).toBeInTheDocument();
      expect(within(grid).getAllByRole('listitem')).toHaveLength(4);
    });
  });

  describe.each([
    ['upcoming', 'Carregando o próximo lançamento', 'Carregando próximos lançamentos'],
    ['past', 'Carregando o último lançamento', 'Carregando lançamentos anteriores'],
  ] as const)('estados (%s)', (kind, heroLoading, gridLoading) => {
    it('mostra esqueletos no destaque e na grade enquanto carrega', () => {
      mockApi({ [kind]: () => new Promise(() => {}) });
      renderPage(kind);

      expect(screen.getByLabelText(heroLoading)).toBeInTheDocument();
      expect(screen.getByLabelText(gridLoading)).toBeInTheDocument();
    });

    it('em erro, mostra a mensagem uma vez só (no destaque) e esconde a grade', async () => {
      mockApi({ [kind]: upstreamError() });
      renderPage(kind);

      await waitFor(() => expect(screen.getAllByRole('alert')).toHaveLength(1));
      expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível buscar os lançamentos agora.');
      expect(screen.queryByRole('region')).not.toBeInTheDocument();
    });

    it('"Tentar de novo" busca outra vez e mostra os dados quando a API volta', async () => {
      let attempts = 0;
      const data = kind === 'upcoming' ? upcomingList : pastList;
      const spy = mockApi({
        [kind]: async () => {
          attempts += 1;
          if (attempts <= 2) throw upstreamError(); // 1ª tentativa + a nova tentativa automática
          return data;
        },
      });
      renderPage(kind);

      await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

      expect(await screen.findByRole('heading', { level: 1, name: data.data[0]!.name })).toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(callsFor(spy, kind)).toBe(3);
    });

    it('não mostra aviso de dados desatualizados, mesmo quando a API responde com cache vencido (stale)', async () => {
      const data = kind === 'upcoming' ? upcomingList : pastList;
      mockApi({ [kind]: { ...data, meta: { ...data.meta, stale: true } } });
      renderPage(kind);

      await screen.findByRole('heading', { level: 1 });
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });
  });
});

describe('LaunchesPage: teste A/B da foto no destaque', () => {
  const heroImage = () => screen.getByRole('region', { name: upcomingList.data[0]!.name }).querySelector('img');

  it('variante control: destaque com a foto', async () => {
    mockApi();
    flagMock.mockReturnValue('control');
    renderPage('upcoming');

    await screen.findByRole('heading', { level: 1 });
    expect(flagMock).toHaveBeenCalledWith(HERO_IMAGE_FLAG);
    expect(heroImage()).toBeInTheDocument();
  });

  it('variante test: destaque sem a foto, e a grade continua com as fotos dela', async () => {
    mockApi();
    flagMock.mockReturnValue('test');
    renderPage('upcoming');

    await screen.findByRole('heading', { level: 1 });
    expect(heroImage()).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Próximos lançamentos' })).toBeInTheDocument();
  });

  it('sem resposta do PostHog (flags carregando ou sem chave), mostra o control', async () => {
    mockApi();
    flagMock.mockReturnValue(undefined);
    renderPage('upcoming');

    await screen.findByRole('heading', { level: 1 });
    expect(heroImage()).toBeInTheDocument();
  });

  it.each(['upcoming', 'past'] as const)('em %s, o clique em "Ver detalhes" registra a conversão', async (kind) => {
    mockApi();
    flagMock.mockReturnValue('test');
    renderPage(kind);
    const first = (kind === 'upcoming' ? upcomingList : pastList).data[0]!;

    await screen.findByRole('heading', { level: 1 });
    await userEvent.click(screen.getByRole('link', { name: 'Ver detalhes' }));

    expect(capture).toHaveBeenCalledOnce();
    expect(capture).toHaveBeenCalledWith(HERO_DETAILS_CLICKED_EVENT, { kind, launch_id: first.id });
  });
});
