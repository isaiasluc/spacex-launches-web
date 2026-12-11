import { useId } from 'react';
import type { Launch } from '../../../api/types';
import { useNow } from '../../../hooks/useNow';
import { formatLaunchDate, formatTimeUntil } from '../../../utils/date';
import { getShortLocation } from '../../../utils/launch';
import { Badge, ButtonLink, LaunchImage, Skeleton, StatusBadge } from '../../atoms';
import { ErrorState, InfoItem } from '../../molecules';

export interface NextLaunchHeroProps {
  /** O próximo lançamento (primeiro item da lista de próximos). */
  launch: Launch | undefined;
  isPending?: boolean;
  error?: unknown;
  onRetry?: () => void;
  /** Para os testes: fixa o fuso e o "agora". No app, ficam o do navegador e a hora atual. */
  timeZone?: string;
  now?: Date;
}

const CARD = 'overflow-hidden rounded-[20px] border border-line bg-surface';

/** Destaque do próximo lançamento (organismo): imagem, status, nome, data, "Faltam...", local, órbita e "Ver detalhes". */
export function NextLaunchHero({ launch, isPending, error, onRetry, timeZone, now: fixedNow }: NextLaunchHeroProps) {
  const liveNow = useNow();
  const now = fixedNow ?? liveNow;
  const titleId = useId();

  if (isPending) return <HeroSkeleton />;
  if (error) return <ErrorState error={error} onRetry={onRetry} />;
  if (!launch) {
    return (
      <section className={`${CARD} p-9`}>
        <p className="m-0 text-ink-soft">Nenhum lançamento futuro programado no momento.</p>
      </section>
    );
  }

  const timeUntil = formatTimeUntil(launch.date, now);

  return (
    <section aria-labelledby={titleId} className={`${CARD} flex flex-wrap`}>
      {/*
        A imagem fica dentro de um bloco com tamanho definido pelo layout e é posicionada para preenchê-lo.
        Direto no flex, uma <img> não encolhe abaixo da largura original do arquivo (min-width: auto)
        e uma foto grande quebraria a linha, empurrando o texto para baixo.
      */}
      <div className="relative min-h-[220px] min-w-0 flex-[1_1_420px] sm:min-h-[340px]">
        <LaunchImage src={launch.image} alt="" className="absolute inset-0 h-full w-full" />
      </div>

      <div className="flex flex-[1_1_420px] flex-col gap-[18px] p-6 sm:p-9">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold text-primary">Próximo lançamento</span>
          <StatusBadge status={launch.status} />
          {launch.webcast.live && <Badge tone="danger">Ao vivo</Badge>}
        </div>

        <h1 id={titleId} className="m-0 text-[28px] leading-tight font-extrabold tracking-tight sm:text-4xl">
          {launch.name}
        </h1>

        <dl className="m-0 grid grid-cols-2 gap-4">
          <InfoItem label="Data">
            <time dateTime={launch.date ?? undefined}>{formatLaunchDate(launch.date, { timeZone, now })}</time>
          </InfoItem>
          <InfoItem label="Faltam">{timeUntil ?? 'A definir'}</InfoItem>
          <InfoItem label="Local">{getShortLocation(launch) ?? 'A definir'}</InfoItem>
          <InfoItem label="Órbita">{launch.mission?.orbit ?? 'A definir'}</InfoItem>
        </dl>

        <ButtonLink to={`/launches/${launch.id}`} className="self-start">
          Ver detalhes
        </ButtonLink>
      </div>
    </section>
  );
}

function HeroSkeleton() {
  return (
    <section aria-busy="true" aria-label="Carregando o próximo lançamento" className={`${CARD} flex flex-wrap`}>
      <Skeleton className="min-h-[220px] flex-[1_1_420px] rounded-none sm:min-h-[340px]" />
      <div className="flex flex-[1_1_420px] flex-col gap-[18px] p-6 sm:p-9">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-10 w-4/5" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
        </div>
        <Skeleton className="h-12 w-36 rounded-[10px]" />
      </div>
    </section>
  );
}
