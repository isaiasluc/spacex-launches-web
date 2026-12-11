import type { LaunchDetail } from '../../../api/types';
import { useNow } from '../../../hooks/useNow';
import { formatFullDate, formatPrecision, formatTimeSince, formatTimeUntil, formatWindow } from '../../../utils/date';
import { formatCoordinates } from '../../../utils/number';
import { ExternalLink, LaunchImage } from '../../atoms';
import { InfoItem, ProbabilityMeter, SectionCard } from '../../molecules';

export interface LaunchSummaryProps {
  launch: LaunchDetail;
  /** Para os testes: fixa o fuso e o "agora". */
  timeZone?: string;
  now?: Date;
}

/**
 * Resumo lateral do detalhe (organismo): data, janela, tempo até/desde o lançamento, clima, agências e plataforma.
 * Itens sem dado na LL2 não aparecem, em vez de mostrar campos vazios.
 */
export function LaunchSummary({ launch, timeZone, now: fixedNow }: LaunchSummaryProps) {
  const liveNow = useNow();
  const now = fixedNow ?? liveNow;

  const precision = formatPrecision(launch.datePrecision);
  const launchWindow = formatWindow(launch.window.start, launch.window.end, { timeZone });
  const until = formatTimeUntil(launch.date, now);
  const since = until ? null : formatTimeSince(launch.date, now);
  const agencies = launch.mission?.agencies ?? [];
  const pad = launch.launchpad;
  const coordinates = formatCoordinates(pad?.latitude, pad?.longitude);

  return (
    <SectionCard title="Resumo">
      <dl className="m-0 flex flex-col gap-[18px]">
        <InfoItem label="Data prevista">
          <time dateTime={launch.date ?? undefined}>
            {formatFullDate(launch.date, { timeZone, precision: launch.datePrecision })}
          </time>
          {precision && <span className="block text-[13px] font-normal text-ink-muted">Precisão: {precision}</span>}
        </InfoItem>

        {launchWindow && <InfoItem label="Janela">{launchWindow}</InfoItem>}
        {until && <InfoItem label="Faltam">{until}</InfoItem>}
        {since && <InfoItem label="Há">{since}</InfoItem>}

        {launch.probability !== null && (
          <InfoItem label="Clima favorável">
            <div className="mt-1.5">
              <ProbabilityMeter value={launch.probability} label="Chance de clima favorável" />
            </div>
            {launch.weatherConcerns && (
              <span className="mt-1.5 block text-[13px] font-normal text-ink-soft">Atenção: {launch.weatherConcerns}</span>
            )}
          </InfoItem>
        )}

        {agencies.length > 0 && <InfoItem label={agencies.length > 1 ? 'Agências' : 'Agência'}>{agencies.join(', ')}</InfoItem>}
      </dl>

      {pad && (
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <dl className="m-0">
            <InfoItem label="Plataforma">
              {pad.name}
              {pad.location && <span className="block font-normal text-ink-soft">{pad.location}</span>}
              {coordinates && <span className="block text-[13px] font-normal text-ink-muted">{coordinates}</span>}
            </InfoItem>
          </dl>
          {pad.mapImage && (
            <div className="relative mt-1 aspect-[16/10] overflow-hidden rounded-[10px]">
              <LaunchImage src={pad.mapImage} alt={`Mapa de ${pad.name}`} className="absolute inset-0 h-full w-full" />
            </div>
          )}
          {pad.mapUrl && (
            <ExternalLink href={pad.mapUrl} className="self-start">
              Abrir no mapa
            </ExternalLink>
          )}
        </div>
      )}
    </SectionCard>
  );
}
