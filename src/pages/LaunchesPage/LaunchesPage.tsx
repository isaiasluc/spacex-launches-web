import { usePostHog } from '@posthog/react';
import { HERO_DETAILS_CLICKED_EVENT } from '../../analytics/experiments';
import type { LaunchListKind } from '../../api/types';
import { LaunchGridSection, LaunchHero } from '../../components/organisms';
import { LaunchesTemplate } from '../../components/templates';
import { useHeroImageVariant, useLaunches } from '../../hooks';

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
 * "Ver mais" na grade busca a página seguinte da API.
 */
export function LaunchesPage({ kind }: LaunchesPageProps) {
  const query = useLaunches(kind);
  const text = LIST_TEXT[kind];
  // Teste A/B (PostHog): control mostra a foto no destaque, test não mostra.
  const heroVariant = useHeroImageVariant();
  const posthog = usePostHog();

  const [first, ...others] = query.data?.launches ?? [];
  // Durante o "Tentar de novo" o status continua "error"; tratar como carregando mostra o esqueleto e dá retorno ao clique.
  const loading = query.isPending || (query.isError && query.isFetching && !query.data);
  // Só a página 1 derruba a página inteira. Se falhar um "ver mais", os cartões ficam e o erro aparece na grade.
  const firstPageError = query.data ? undefined : query.error;
  // A grade some quando há erro (o destaque já mostra a mensagem) ou quando a lista está vazia.
  const showGrid = loading || (!firstPageError && (query.data?.launches.length ?? 0) > 0);

  return (
    <LaunchesTemplate
      hero={
        <LaunchHero
          kind={kind}
          launch={first}
          isPending={loading}
          error={loading ? undefined : firstPageError}
          onRetry={() => void query.refetch()}
          showImage={heroVariant === 'control'}
          // Conversão do teste A/B. Sem PostHog iniciado (sem chave, nos testes), o capture não envia nada.
          onDetailsClick={() => posthog.capture(HERO_DETAILS_CLICKED_EVENT, { kind, launch_id: first?.id })}
        />
      }
      list={
        showGrid ? (
          <LaunchGridSection
            title={text.title}
            variant={kind}
            launches={query.data ? others : undefined}
            // O destaque fica com o 1º item, então a grade tem um a menos que o total da API.
            total={query.data ? Math.max(query.data.total - 1, 0) : undefined}
            hasMore={query.hasNextPage}
            onLoadMore={() => void query.fetchNextPage()}
            isLoadingMore={query.isFetchingNextPage}
            loadMoreError={query.isFetchNextPageError ? query.error : undefined}
            isPending={loading}
            emptyMessage={text.empty}
          />
        ) : null
      }
    />
  );
}
