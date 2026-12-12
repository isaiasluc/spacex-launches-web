import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import { ApiError } from '../api/errors';
import { launchKeys } from '../api/queries';
import { pastList, upcomingList } from '../test/fixtures';
import { createQueryWrapper } from '../test/render';
import { useLaunches } from './useLaunches';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useLaunches', () => {
  it('busca a lista de próximos', async () => {
    const getLaunches = vi.spyOn(api, 'getLaunches').mockResolvedValue(upcomingList);
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useLaunches('upcoming'), { wrapper: Wrapper });

    expect(result.current.isPending).toBe(true);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.data).toHaveLength(2);
    expect(getLaunches).toHaveBeenCalledWith('upcoming', {}, { signal: expect.any(AbortSignal) });
  });

  it('busca a lista de passados com chave própria', async () => {
    vi.spyOn(api, 'getLaunches').mockResolvedValue(pastList);
    const { client, Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useLaunches('past'), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(client.getQueryData(launchKeys.list('past'))).toEqual(pastList);
  });

  it('aplica o limit no front e mantém o meta da API', async () => {
    vi.spyOn(api, 'getLaunches').mockResolvedValue(upcomingList);
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useLaunches('upcoming', { limit: 1 }), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.data.map((l) => l.name)).toEqual(['Falcon 9 Block 5 | USSF-xxx ("TH-4")']);
    expect(result.current.data?.meta.total).toBe(upcomingList.meta.total);
  });

  it('destaque (limit 1) e lista completa dividem uma única requisição', async () => {
    const getLaunches = vi.spyOn(api, 'getLaunches').mockResolvedValue(upcomingList);
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(
      () => ({ next: useLaunches('upcoming', { limit: 1 }), all: useLaunches('upcoming') }),
      { wrapper: Wrapper },
    );

    await waitFor(() => expect(result.current.all.isSuccess).toBe(true));
    expect(result.current.next.data?.data).toHaveLength(1);
    expect(result.current.all.data?.data).toHaveLength(2);
    expect(getLaunches).toHaveBeenCalledTimes(1);
  });

  it('expõe o ApiError quando a API falha', async () => {
    vi.spyOn(api, 'getLaunches').mockRejectedValue(new ApiError('LL2 fora', 502, 'UPSTREAM_ERROR'));
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useLaunches('upcoming'), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toMatchObject({ code: 'UPSTREAM_ERROR' });
  });
});
