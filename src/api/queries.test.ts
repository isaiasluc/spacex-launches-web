import { afterEach, describe, expect, it, vi } from 'vitest';
import { launchDetailResponse, upcomingList } from '../test/fixtures';
import { api } from './client';
import { ApiError } from './errors';
import { getNextPage, launchesQueryOptions, launchKeys, launchQueryOptions, MAX_PAGE, shouldRetry } from './queries';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('launchKeys', () => {
  it('são hierárquicas para invalidar por grupo', () => {
    expect(launchKeys.list('upcoming')).toEqual(['launches', 'list', 'upcoming']);
    expect(launchKeys.detail('x')).toEqual(['launches', 'detail', 'x']);
    expect(launchKeys.list('past').slice(0, 1)).toEqual(launchKeys.all);
  });
});

describe('shouldRetry', () => {
  it.each([
    ['rede', new ApiError('x', 0, 'NETWORK_ERROR'), 0, true],
    ['5xx', new ApiError('x', 502, 'UPSTREAM_ERROR'), 0, true],
    ['503 de limite de chamadas (a API já diz quando tentar)', new ApiError('x', 503, 'UPSTREAM_RATE_LIMITED'), 0, false],
    ['502 da LL2', new ApiError('x', 502, 'UPSTREAM_ERROR'), 0, true],
    ['404', new ApiError('x', 404, 'NOT_FOUND'), 0, false],
    ['400', new ApiError('x', 400, 'VALIDATION_ERROR'), 0, false],
    ['5xx na segunda falha', new ApiError('x', 502, 'UPSTREAM_ERROR'), 1, false],
  ])('%s', (_label, error, failureCount, expected) => {
    expect(shouldRetry(failureCount, error)).toBe(expected);
  });
});

describe('query options', () => {
  it('a lista usa a chave do tipo, começa na página 1 e repassa página e signal ao cliente', async () => {
    const getLaunches = vi.spyOn(api, 'getLaunches').mockResolvedValue(upcomingList);
    const options = launchesQueryOptions('upcoming');
    const signal = new AbortController().signal;

    expect(options.queryKey).toEqual(launchKeys.list('upcoming'));
    expect(options.initialPageParam).toBe(1);
    await options.queryFn!({ pageParam: 3, signal } as never);
    expect(getLaunches).toHaveBeenCalledWith('upcoming', { page: 3 }, { signal });
  });

  it('o detalhe usa a chave do id e repassa o signal ao cliente', async () => {
    const getLaunch = vi.spyOn(api, 'getLaunch').mockResolvedValue(launchDetailResponse);
    const options = launchQueryOptions('abc');
    const signal = new AbortController().signal;

    expect(options.queryKey).toEqual(launchKeys.detail('abc'));
    await options.queryFn!({ signal } as never);
    expect(getLaunch).toHaveBeenCalledWith('abc', { signal });
  });
});

describe('getNextPage', () => {
  const withMeta = (page: number, hasMore: boolean) => ({ ...upcomingList, meta: { ...upcomingList.meta, page, hasMore } });

  it('pede a página seguinte enquanto a API diz que há mais', () => {
    expect(getNextPage(withMeta(1, true))).toBe(2);
  });

  it('para quando a API diz que acabou', () => {
    expect(getNextPage(withMeta(2, false))).toBeUndefined();
  });

  it('para no MAX_PAGE, mesmo com hasMore (a API recusa a página seguinte)', () => {
    expect(getNextPage(withMeta(MAX_PAGE, true))).toBeUndefined();
  });
});
