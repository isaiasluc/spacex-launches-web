import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import { ApiError } from '../api/errors';
import { launchKeys } from '../api/queries';
import type { Launch, LaunchList } from '../api/types';
import { pastLaunches, pastList, upcomingList } from '../test/fixtures';
import { createQueryWrapper } from '../test/render';
import { selectLaunches, useLaunches } from './useLaunches';

afterEach(() => {
  vi.restoreAllMocks();
});

/** Lançamento distinto a partir do exemplo. */
const launch = (id: string): Launch => ({ ...pastLaunches[0]!, id, name: `Missão ${id}` });

/** Página `page` de uma lista com `total` itens; `ids` são os itens desta página. */
function page(pageNumber: number, ids: string[], { total = 3, hasMore = false, stale = false, cachedAt = '2026-12-12T00:00:00Z' } = {}): LaunchList {
  return { data: ids.map(launch), meta: { page: pageNumber, pageSize: 20, total, hasMore, stale, cachedAt } };
}

describe('useLaunches', () => {
  it('busca a página 1 da lista de próximos', async () => {
    const getLaunches = vi.spyOn(api, 'getLaunches').mockResolvedValue(upcomingList);
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useLaunches('upcoming'), { wrapper: Wrapper });

    expect(result.current.isPending).toBe(true);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.launches).toHaveLength(2);
    expect(result.current.data?.total).toBe(upcomingList.meta.total);
    expect(result.current.hasNextPage).toBe(false);
    expect(getLaunches).toHaveBeenCalledWith('upcoming', { page: 1 }, { signal: expect.any(AbortSignal) });
  });

  it('guarda as páginas de passados na chave própria', async () => {
    vi.spyOn(api, 'getLaunches').mockResolvedValue(pastList);
    const { client, Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useLaunches('past'), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(client.getQueryData(launchKeys.list('past'))).toEqual({ pages: [pastList], pageParams: [1] });
  });

  it('fetchNextPage busca a página seguinte e junta na mesma lista', async () => {
    const getLaunches = vi
      .spyOn(api, 'getLaunches')
      .mockImplementation(async (_kind, params) =>
        params?.page === 2 ? page(2, ['c'], { hasMore: false }) : page(1, ['a', 'b'], { hasMore: true }),
      );
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useLaunches('past'), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.hasNextPage).toBe(true));

    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.data?.launches.map((l) => l.id)).toEqual(['a', 'b', 'c']));
    expect(result.current.hasNextPage).toBe(false);
    expect(getLaunches).toHaveBeenLastCalledWith('past', { page: 2 }, { signal: expect.any(AbortSignal) });
  });

  it('expõe o ApiError quando a API falha', async () => {
    vi.spyOn(api, 'getLaunches').mockRejectedValue(new ApiError('LL2 fora', 502, 'UPSTREAM_ERROR'));
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useLaunches('upcoming'), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toMatchObject({ code: 'UPSTREAM_ERROR' });
  });
});

describe('selectLaunches', () => {
  it('tira os repetidos quando a lista andou entre uma página e outra', () => {
    const view = selectLaunches({ pages: [page(1, ['a', 'b']), page(2, ['b', 'c'])], pageParams: [1, 2] });

    expect(view.launches.map((l) => l.id)).toEqual(['a', 'b', 'c']);
  });

  it('avisa stale se qualquer página veio vencida e usa o cachedAt mais antigo', () => {
    const view = selectLaunches({
      pages: [
        page(1, ['a'], { cachedAt: '2026-12-12T01:00:00Z' }),
        page(2, ['b'], { stale: true, cachedAt: '2026-12-11T20:00:00Z', total: 5 }),
      ],
      pageParams: [1, 2],
    });

    expect(view.stale).toBe(true);
    expect(view.cachedAt).toBe('2026-12-11T20:00:00Z');
    expect(view.total).toBe(5);
  });
});
