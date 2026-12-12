import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { launchesQueryOptions } from '../api/queries';
import type { LaunchList, LaunchListKind } from '../api/types';

export interface UseLaunchesOptions {
  /** Corta a lista no front. Sem valor, devolve a página inteira. */
  limit?: number;
}

/**
 * Lista de próximos ou passados (página 1).
 * `limit` corta a lista no front: `useLaunches('upcoming', { limit: 1 })` e `useLaunches('upcoming')`
 * compartilham o mesmo cache e a mesma requisição.
 *
 * @example
 * const { data, isPending, error } = useLaunches('upcoming', { limit: 1 });
 * const next = data?.data[0];
 */
export function useLaunches(kind: LaunchListKind, { limit }: UseLaunchesOptions = {}) {
  // useCallback deixa a função estável: o TanStack só recalcula o select quando o dado ou o limit mudam.
  const select = useCallback(
    (list: LaunchList): LaunchList => (limit === undefined ? list : { ...list, data: list.data.slice(0, limit) }),
    [limit],
  );

  return useQuery({ ...launchesQueryOptions(kind), select });
}
