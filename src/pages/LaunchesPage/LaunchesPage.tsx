import type { LaunchListKind } from '../../api/types';
import { StaleNotice } from '../../components/molecules';
import { LaunchGridSection, LaunchHero } from '../../components/organisms';
import { LaunchesTemplate } from '../../components/templates';
import { useLaunches } from '../../hooks';

export interface LaunchesPageProps {
  /** "upcoming": página Próximos (rota /). "past": página Passados (rota /past). */
  kind: LaunchListKind;
}

/** O que muda na lista abaixo do destaque entre as duas páginas. */
const LIST_TEXT: Record<LaunchListKind, { title: string; empty: string }> = {
  upcoming: { title: 'Próximos lançamentos', empty: 'Nenhum outro lançamento programado por enquanto.' },
  past: { title: 'Lançamentos anteriores', empty: 'Nenhum lançamento anterior encontrado.' },
};

/**
 * Páginas Próximos e Passados: ligam uma lista da API ao LaunchesTemplate.
 * O 1º item vai para o destaque (próximo ou último lançamento) e o resto para a grade, com uma requisição só.
 */
export function LaunchesPage({ kind }: LaunchesPageProps) {
  const query = useLaunches(kind);
  const text = LIST_TEXT[kind];

  const [first, ...others] = query.data?.data ?? [];
  // Durante o "Tentar de novo" o status continua "error"; tratar como carregando mostra o esqueleto e dá retorno ao clique.
  const loading = query.isPending || (query.isError && query.isFetching);
  // A grade some quando há erro (o destaque já mostra a mensagem) ou quando a lista está vazia.
  const showGrid = loading || (!query.isError && (query.data?.data.length ?? 0) > 0);

  return (
    <LaunchesTemplate
      notice={query.data?.meta.stale ? <StaleNotice cachedAt={query.data.meta.cachedAt} /> : null}
      hero={
        <LaunchHero
          kind={kind}
          launch={first}
          isPending={loading}
          error={loading ? undefined : query.error}
          onRetry={() => void query.refetch()}
        />
      }
      list={
        showGrid ? (
          <LaunchGridSection
            title={text.title}
            variant={kind}
            launches={query.data ? others : undefined}
            isPending={loading}
            emptyMessage={text.empty}
          />
        ) : null
      }
    />
  );
}
