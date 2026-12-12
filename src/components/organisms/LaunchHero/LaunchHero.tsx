import { useId } from 'react';
import type { Launch, LaunchListKind } from '../../../api/types';
import { useNow } from '../../../hooks/useNow';
import { formatLaunchDate, formatPrecision, formatTimeSince, formatTimeUntil, hasExactTime } from '../../../utils/date';
import { getShortLocation } from '../../../utils/launch';
import { Badge, ButtonLink, LaunchImage, Skeleton, StatusBadge } from '../../atoms';
import { ErrorState, InfoItem } from '../../molecules';

export interface LaunchHeroProps {
  /** "upcoming": próximo lançamento, com "Faltam". "past": último lançamento, com "Há". */
  kind: LaunchListKind;
  /** O lançamento em destaque (primeiro item da lista). */
  launch: Launch | undefined;
  isPending?: boolean;
  error?: unknown;
  onRetry?: () => void;
  /** Mostra a foto do lançamento ao lado do texto. Padrão: true. É o que muda entre as variantes do teste A/B. */
  showImage?: boolean;
  /** Chamado no clique em "Ver detalhes", antes de navegar. A página usa para registrar a conversão do teste A/B. */
  onDetailsClick?: () => void;
  /** Para os testes: fixa o fuso e o "agora". No app, ficam o do navegador e a hora atual. */
  timeZone?: string;
  now?: Date;
}

/** O que muda entre o destaque do próximo e o do último lançamento. */
const TEXT: Record<LaunchListKind, { label: string; timeLabel: string; empty: string; loading: string }> = {
  upcoming: {
    label: 'Próximo lançamento',
    timeLabel: 'Faltam',
    empty: 'Nenhum lançamento futuro programado no momento.',
    loading: 'Carregando o próximo lançamento',
  },
  past: {
    label: 'Último lançamento',
    timeLabel: 'Há',
    empty: 'Nenhum lançamento passado encontrado.',
    loading: 'Carregando o último lançamento',
  },
};

const CARD = 'overflow-hidden rounded-[20px] border border-line bg-surface';

/**
 * Destaque de um lançamento (organismo): imagem, status, nome, data, tempo até (ou desde) o lançamento,
 * local, órbita e "Ver detalhes". Usado para o próximo lançamento e para o último.
 */
export function LaunchHero({
  kind,
  launch,
  isPending,
  error,
  onRetry,
  showImage = true,
  onDetailsClick,
  timeZone,
  now: fixedNow,
}: LaunchHeroProps) {
  const liveNow = useNow();
  const now = fixedNow ?? liveNow;
  const titleId = useId();
  const text = TEXT[kind];

  if (isPending) return <HeroSkeleton label={text.loading} showImage={showImage} />;
  if (error) return <ErrorState error={error} onRetry={onRetry} />;
  if (!launch) {
    return (
      <section className={`${CARD} p-9`}>
        <p className="m-0 text-ink-soft">{text.empty}</p>
      </section>
    );
  }

  // Contagem regressiva só com horário definido. Sem ele (ex.: "dez 2026"), mostra a precisão da data.
  const exact = hasExactTime(launch.datePrecision);
  const elapsed = kind === 'upcoming' ? formatTimeUntil(launch.date, now) : formatTimeSince(launch.date, now);

  return (
    <section aria-labelledby={titleId} className={`${CARD} flex flex-wrap`}>
      {/*
        A imagem fica dentro de um bloco com tamanho definido pelo layout e é posicionada para preenchê-lo.
        Direto no flex, uma <img> não encolhe abaixo da largura original do arquivo (min-width: auto)
        e uma foto grande quebraria a linha, empurrando o texto para baixo.
      */}
      {showImage && (
        <div className="relative min-h-[220px] min-w-0 flex-[1_1_420px] sm:min-h-[340px]">
          <LaunchImage src={launch.image?.url} alt="" className="absolute inset-0 h-full w-full" />
        </div>
      )}

      <div className="flex flex-[1_1_420px] flex-col gap-[18px] p-6 sm:p-9">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold text-primary">{text.label}</span>
          <StatusBadge status={launch.status} />
          {launch.webcastLive && <Badge tone="danger">Ao vivo</Badge>}
        </div>

        <h1 id={titleId} className="m-0 text-[28px] leading-tight font-extrabold tracking-tight sm:text-4xl">
          {launch.name}
        </h1>

        <dl className="m-0 grid grid-cols-2 gap-4">
          <InfoItem label="Data">
            <time dateTime={launch.date ?? undefined}>{formatLaunchDate(launch.date, { timeZone, now, precision: launch.datePrecision })}</time>
          </InfoItem>
          {exact ? (
            <InfoItem label={text.timeLabel}>{elapsed ?? 'A definir'}</InfoItem>
          ) : (
            <InfoItem label="Precisão">{formatPrecision(launch.datePrecision)}</InfoItem>
          )}
          <InfoItem label="Local">{getShortLocation(launch) ?? 'A definir'}</InfoItem>
          <InfoItem label="Órbita">{launch.mission?.orbit ?? 'A definir'}</InfoItem>
        </dl>

        <ButtonLink to={`/launches/${launch.id}`} onClick={onDetailsClick} className="self-start">
          Ver detalhes
        </ButtonLink>
      </div>
    </section>
  );
}

function HeroSkeleton({ label, showImage }: { label: string; showImage: boolean }) {
  return (
    <section aria-busy="true" aria-label={label} className={`${CARD} flex flex-wrap`}>
      {showImage && <Skeleton className="min-h-[220px] flex-[1_1_420px] rounded-none sm:min-h-[340px]" />}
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
