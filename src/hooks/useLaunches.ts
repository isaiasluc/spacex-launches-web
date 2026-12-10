import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { launchesQueryOptions } from '../api/queries';
import type { LaunchList, LaunchListKind, LaunchListParams } from '../api/types';

/**
 * Lista de próximos ou passados.
 * `limit` corta a lista no front: `useLaunches('upcoming', { limit: 1 })` e `useLaunches('upcoming')`
 * compartilham o mesmo cache e a mesma requisição.
 *
 * @example
 * const { data, isPending, error } = useLaunches('upcoming', { limit: 1 });
 * const next = data?.data[0];
 */
export function useLaunches(kind: LaunchListKind, { limit }: LaunchListParams = {}) {
  // useCallback deixa a função estável: o TanStack só recalcula o select quando o dado ou o limit mudam.
  const select = useCallback(
    (list: LaunchList): LaunchList => {
      if (limit === undefined) return list;
      const data = list.data.slice(0, limit);
      return { data, meta: { ...list.meta, count: data.length } };
    },
    [limit],
  );

  return useQuery({ ...launchesQueryOptions(kind), select });
}
