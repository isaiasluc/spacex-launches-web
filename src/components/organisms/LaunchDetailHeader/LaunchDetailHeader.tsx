import type { LaunchDetail } from '../../../api/types';
import { Badge, ExternalLink, LaunchImage, StatusBadge } from '../../atoms';
import { getMissionTypeLabel } from '../../../utils/mission';

export interface LaunchDetailHeaderProps {
  launch: LaunchDetail;
}

/**
 * Topo da página de detalhes (organismo): imagem larga, selos, nome, descrição da missão,
 * link da transmissão e motivo de falha.
 */
export function LaunchDetailHeader({ launch }: LaunchDetailHeaderProps) {
  // A transmissão ao vivo tem prioridade; sem ela, a primeira da lista (a LL2 ordena por relevância).
  const webcast = launch.webcasts.find((item) => item.live) ?? launch.webcasts[0];

  return (
    <header className="flex flex-col gap-8">
      {/* Mesmo cuidado do destaque: a imagem preenche um bloco com proporção fixa, sem depender do tamanho do arquivo. */}
      <div className="relative aspect-video overflow-hidden rounded-[20px] sm:aspect-[3/1]">
        <LaunchImage src={launch.image?.url} alt="" className="absolute inset-0 h-full w-full" />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={launch.status} />
          {launch.mission?.type && <Badge>{getMissionTypeLabel(launch.mission.type)}</Badge>}
          {launch.webcastLive && <Badge tone="danger">Ao vivo</Badge>}
        </div>

        <h1 className="m-0 text-[28px] leading-tight font-extrabold tracking-tight sm:text-[44px]">{launch.name}</h1>

        {launch.mission?.description && (
          <p className="m-0 max-w-[760px] text-[17px] leading-relaxed text-ink-soft">{launch.mission.description}</p>
        )}

        {webcast && (
          <ExternalLink href={webcast.url} className="self-start">
            {launch.webcastLive ? 'Assistir ao vivo' : 'Assistir à transmissão'}
          </ExternalLink>
        )}

        {launch.failReason && (
          <p className="m-0 max-w-[760px] rounded-xl bg-danger-bg px-4 py-3 text-sm text-danger-fg">
            <strong>Motivo da falha:</strong> {launch.failReason}
          </p>
        )}
      </div>
    </header>
  );
}
