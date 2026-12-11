import type { LaunchDetail } from '../../../api/types';
import { Badge, LaunchImage, StatusBadge } from '../../atoms';

export interface LaunchDetailHeaderProps {
  launch: LaunchDetail;
}

/** Topo da página de detalhes (organismo): imagem larga, selos, nome, descrição da missão e motivo de falha. */
export function LaunchDetailHeader({ launch }: LaunchDetailHeaderProps) {
  return (
    <header className="flex flex-col gap-8">
      {/* Mesmo cuidado do destaque: a imagem preenche um bloco com proporção fixa, sem depender do tamanho do arquivo. */}
      <div className="relative aspect-video overflow-hidden rounded-[20px] sm:aspect-[3/1]">
        <LaunchImage src={launch.image} alt="" className="absolute inset-0 h-full w-full" />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={launch.status} />
          {launch.mission?.type && <Badge>{launch.mission.type}</Badge>}
          {launch.webcast.live && <Badge tone="danger">Ao vivo</Badge>}
        </div>

        <h1 className="m-0 text-[28px] leading-tight font-extrabold tracking-tight sm:text-[44px]">{launch.name}</h1>

        {launch.mission?.description && (
          <p className="m-0 max-w-[760px] text-[17px] leading-relaxed text-ink-soft">{launch.mission.description}</p>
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
