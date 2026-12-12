import { type InfiniteData, useInfiniteQuery } from '@tanstack/react-query';
import { launchesQueryOptions } from '../api/queries';
import type { Launch, LaunchList, LaunchListKind } from '../api/types';

/** As páginas já carregadas, juntas numa lista só. */
export interface LaunchesView {
  /** Lançamentos de todas as páginas carregadas, na ordem da API e sem repetidos. */
  launches: Launch[];
  /** Total da lista na API (todas as páginas), do `meta.total` da última página carregada. */
  total: number;
  /** true se alguma página veio da cache vencida (LL2 fora). */
  stale: boolean;
  /** O `cachedAt` mais antigo entre as páginas: o que vale mostrar no aviso de dados desatualizados. */
  cachedAt: string;
}

/**
 * Junta as páginas. Entre um "ver mais" e outro a lista na LL2 pode andar (um próximo vira passado,
 * por exemplo) e o mesmo lançamento aparecer em duas páginas; o id repetido sai para não duplicar o cartão.
 * Fora do hook para ter referência estável: o TanStack só recalcula quando as páginas mudam.
 */
export function selectLaunches(data: InfiniteData<LaunchList, number>): LaunchesView {
  const seen = new Set<string>();
  const launches: Launch[] = [];
  for (const page of data.pages) {
    for (const launch of page.data) {
      if (seen.has(launch.id)) continue;
      seen.add(launch.id);
      launches.push(launch);
    }
  }

  const metas = data.pages.map((page) => page.meta);
  const last = metas[metas.length - 1]!;
  return {
    launches,
    total: last.total,
    stale: metas.some((meta) => meta.stale),
    cachedAt: metas.reduce((oldest, meta) => (meta.cachedAt < oldest ? meta.cachedAt : oldest), last.cachedAt),
  };
}

/**
 * Lista de próximos ou passados, uma página (20 itens) por vez.
 * Começa só com a página 1; `fetchNextPage()` traz a seguinte e `hasNextPage` diz se ainda há.
 *
 * @example
 * const { data, isPending, hasNextPage, fetchNextPage } = useLaunches('past');
 * const latest = data?.launches[0];
 */
export function useLaunches(kind: LaunchListKind) {
  return useInfiniteQuery({ ...launchesQueryOptions(kind), select: selectLaunches });
}
