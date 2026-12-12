import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { api } from './client';
import { isApiError } from './errors';
import type { LaunchList, LaunchListKind } from './types';

/**
 * Configuração de cache do TanStack Query para os lançamentos.
 * Os hooks que usam isto ficam em src/hooks.
 */

/**
 * Chaves de cache, num lugar só.
 * Hierárquicas: invalidar `launchKeys.all` invalida listas e detalhes de uma vez.
 */
export const launchKeys = {
  all: ['launches'] as const,
  lists: () => [...launchKeys.all, 'list'] as const,
  list: (kind: LaunchListKind) => [...launchKeys.lists(), kind] as const,
  details: () => [...launchKeys.all, 'detail'] as const,
  detail: (id: string) => [...launchKeys.details(), id] as const,
};

/**
 * Tenta de novo uma vez só em erros que podem passar (rede, 5xx).
 * Não tenta em 4xx (id inválido, não encontrado) nem no 503 de limite de chamadas:
 * a API já avisou quanto tempo esperar (Retry-After), e repetir na hora daria o mesmo erro.
 */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) return false;
  if (isApiError(error) && error.status >= 400 && error.status < 500) return false;
  if (isApiError(error) && error.code === 'UPSTREAM_RATE_LIMITED') return false;
  return true;
}

/** Última página que a API aceita (MAX_PAGE no service da API). Acima disso ela responde 400. */
export const MAX_PAGE = 10;

/**
 * Próxima página a pedir, ou undefined quando acabou (o TanStack entende como `hasNextPage: false`).
 * Para no `hasMore` da API e também no MAX_PAGE, para nunca pedir uma página que a API recusa.
 */
export function getNextPage(lastPage: LaunchList): number | undefined {
  const { page, hasMore } = lastPage.meta;
  return hasMore && page < MAX_PAGE ? page + 1 : undefined;
}

/**
 * Opções da query infinita de uma lista: uma página da API (20 itens) por vez, para o "ver mais".
 * Servem também fora de componentes, ex.: `queryClient.prefetchInfiniteQuery(launchesQueryOptions('past'))`.
 */
export function launchesQueryOptions(kind: LaunchListKind) {
  return infiniteQueryOptions({
    queryKey: launchKeys.list(kind),
    queryFn: ({ pageParam, signal }) => api.getLaunches(kind, { page: pageParam }, { signal }),
    initialPageParam: 1,
    getNextPageParam: getNextPage,
    retry: shouldRetry,
  });
}

/** Opções da query do detalhe. Ex.: `queryClient.prefetchQuery(launchQueryOptions(id))`. */
export function launchQueryOptions(id: string) {
  return queryOptions({
    queryKey: launchKeys.detail(id),
    queryFn: ({ signal }) => api.getLaunch(id, { signal }),
    retry: shouldRetry,
  });
}
