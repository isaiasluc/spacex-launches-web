import { queryOptions } from '@tanstack/react-query';
import { api } from './client';
import { isApiError } from './errors';
import type { LaunchListKind } from './types';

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
 * Tenta de novo uma vez só em erros que podem passar (rede, 5xx, LL2 ocupada).
 * Erros 4xx (id inválido, não encontrado) não mudam tentando de novo.
 */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) return false;
  if (isApiError(error) && error.status >= 400 && error.status < 500) return false;
  return true;
}

/**
 * Opções da query de uma lista. Servem também fora de componentes,
 * ex.: `queryClient.prefetchQuery(launchesQueryOptions('past'))`.
 * A chave não inclui o limit: a lista completa é buscada uma vez e o limit é aplicado no hook.
 */
export function launchesQueryOptions(kind: LaunchListKind) {
  return queryOptions({
    queryKey: launchKeys.list(kind),
    queryFn: ({ signal }) => api.getLaunches(kind, {}, { signal }),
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
