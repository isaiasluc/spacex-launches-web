import { LaunchGridSection, NextLaunchHero } from '../../components/organisms';
import { StaleNotice } from '../../components/molecules';
import { HomeTemplate } from '../../components/templates';
import { useLaunches } from '../../hooks';

/**
 * Página inicial: liga os dados da API ao HomeTemplate.
 * Uma única lista de próximos alimenta o destaque (1º item) e a grade (o resto).
 */
export function HomePage() {
  const upcoming = useLaunches('upcoming');

  const [next, ...others] = upcoming.data?.data ?? [];
  // Durante o "Tentar de novo" o status continua "error"; mostrar o esqueleto dá retorno ao clique.
  const loading = upcoming.isPending || (upcoming.isError && upcoming.isFetching);
  const retry = () => void upcoming.refetch();

  // A grade some quando há erro (o destaque já mostra a mensagem) ou quando não há nenhum lançamento.
  const showUpcomingGrid = loading || (!upcoming.isError && (upcoming.data?.data.length ?? 0) > 0);

  return (
    <HomeTemplate
      notice={upcoming.data?.meta.stale ? <StaleNotice cachedAt={upcoming.data.meta.cachedAt} /> : null}
      hero={
        <NextLaunchHero
          launch={next}
          isPending={loading}
          error={loading ? undefined : upcoming.error}
          onRetry={retry}
        />
      }
      upcoming={
        showUpcomingGrid ? (
          <LaunchGridSection
            title="Próximos lançamentos"
            variant="upcoming"
            launches={upcoming.data ? others : undefined}
            isPending={loading}
            emptyMessage="Nenhum outro lançamento programado por enquanto."
          />
        ) : null
      }
      past={null}
    />
  );
}
