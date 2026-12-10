import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import { ApiError } from '../api/errors';
import { launchDetailResponse } from '../test/fixtures';
import { createQueryWrapper } from '../test/render';
import { useLaunch } from './useLaunch';

const ID = launchDetailResponse.data.id;

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useLaunch', () => {
  it('busca o detalhe pelo id', async () => {
    const getLaunch = vi.spyOn(api, 'getLaunch').mockResolvedValue(launchDetailResponse);
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useLaunch(ID), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.data.rocketDetails?.heightMeters).toBe(70);
    expect(getLaunch).toHaveBeenCalledWith(ID, { signal: expect.any(AbortSignal) });
  });

  it('fica desligado sem id e não chama a API', () => {
    const getLaunch = vi.spyOn(api, 'getLaunch');
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useLaunch(undefined), { wrapper: Wrapper });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getLaunch).not.toHaveBeenCalled();
  });

  it('não tenta de novo quando o lançamento não existe (404)', async () => {
    const getLaunch = vi.spyOn(api, 'getLaunch').mockRejectedValue(new ApiError('não encontrado', 404, 'NOT_FOUND'));
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useLaunch(ID), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toMatchObject({ code: 'NOT_FOUND' });
    expect(getLaunch).toHaveBeenCalledTimes(1);
  });

  it('tenta mais uma vez quando a API está fora (5xx) e se recupera', async () => {
    const getLaunch = vi
      .spyOn(api, 'getLaunch')
      .mockRejectedValueOnce(new ApiError('LL2 fora', 502, 'UPSTREAM_ERROR'))
      .mockResolvedValueOnce(launchDetailResponse);
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useLaunch(ID), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getLaunch).toHaveBeenCalledTimes(2);
  });
});
