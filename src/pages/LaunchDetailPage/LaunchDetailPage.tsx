import type { ReactNode } from 'react';
import { useParams } from 'react-router';
import { isApiError } from '../../api/errors';
import { BackLink, ButtonLink } from '../../components/atoms';
import { EmptyState, ErrorState, StaleNotice } from '../../components/molecules';
import {
  BoostersSection,
  LaunchDetailHeader,
  LaunchDetailSkeleton,
  LaunchSummary,
  RocketSection,
} from '../../components/organisms';
import { LaunchDetailTemplate } from '../../components/templates';
import { useLaunch } from '../../hooks';

/** 404 (não existe ou não é da SpaceX) e 400 (id que não é UUID): tentar de novo não adianta. */
function isNotFound(error: unknown) {
  return isApiError(error) && (error.status === 404 || error.status === 400);
}

/**
 * Página de detalhes (/launches/:id): liga o useLaunch(id) ao LaunchDetailTemplate.
 * Estados: carregando (esqueleto), não encontrado (saída para a lista), erro (tentar de novo) e sucesso.
 */
export function LaunchDetailPage() {
  const { id } = useParams();
  const query = useLaunch(id);
  const back = <BackLink>Voltar para os lançamentos</BackLink>;

  // Durante o "Tentar de novo" o status continua "error"; tratar como carregando mostra o esqueleto.
  const loading = query.isPending || (query.isError && query.isFetching);

  if (loading) {
    return (
      <StateLayout back={back}>
        <LaunchDetailSkeleton />
      </StateLayout>
    );
  }

  if (query.isError) {
    return (
      <StateLayout back={back}>
        {isNotFound(query.error) ? (
          <EmptyState
            headingLevel={1}
            title="Lançamento não encontrado"
            description="Ele pode ter sido removido da base de dados, ou o link está incompleto. Veja a lista de lançamentos da SpaceX."
            action={<ButtonLink to="/">Ver próximos lançamentos</ButtonLink>}
          />
        ) : (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        )}
      </StateLayout>
    );
  }

  const { data: launch, meta } = query.data;

  return (
    <>
      {/* React 19 leva o <title> para o <head>: a aba do navegador mostra o lançamento aberto. */}
      <title>{`${launch.name} · SpaceX Launches`}</title>
      <LaunchDetailTemplate
        back={back}
        notice={meta.stale ? <StaleNotice cachedAt={meta.cachedAt} /> : null}
        header={<LaunchDetailHeader launch={launch} />}
        main={
          <>
            <RocketSection name={launch.rocket} specs={launch.rocketSpecs} />
            <BoostersSection booster={launch.booster} />
          </>
        }
        aside={<LaunchSummary launch={launch} />}
      />
    </>
  );
}

/** Estados sem conteúdo (carregando, erro): o "Voltar" continua no topo. */
function StateLayout({ back, children }: { back: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      {back}
      {children}
    </div>
  );
}
