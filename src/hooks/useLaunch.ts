import { useQuery } from '@tanstack/react-query';
import { launchQueryOptions } from '../api/queries';

/**
 * Detalhe de um lançamento. Com `id` vazio (ex.: rota ainda sem parâmetro), a query fica desligada.
 *
 * @example
 * const { id } = useParams();
 * const { data, isPending, error } = useLaunch(id);
 */
export function useLaunch(id: string | undefined) {
  return useQuery({
    ...launchQueryOptions(id ?? ''),
    enabled: Boolean(id),
  });
}
