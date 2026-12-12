import type { LaunchDetail } from '../../../api/types';
import { useNow } from '../../../hooks/useNow';
import { formatFullDate, formatPrecision, formatTimeSince, formatTimeUntil, formatWindow, hasExactTime } from '../../../utils/date';
import { InfoItem, SectionCard } from '../../molecules';

export interface LaunchSummaryProps {
  launch: LaunchDetail;
  /** Para os testes: fixa o fuso e o "agora". */
  timeZone?: string;
  now?: Date;
}

/**
 * Resumo lateral do detalhe (organismo): data, janela, tempo até/desde o lançamento, órbita e plataforma.
 * Itens sem dado na LL2 não aparecem, em vez de mostrar campos vazios.
 */
export function LaunchSummary({ launch, timeZone, now: fixedNow }: LaunchSummaryProps) {
  const liveNow = useNow();
  const now = fixedNow ?? liveNow;

  const precision = formatPrecision(launch.datePrecision);
  const exact = hasExactTime(launch.datePrecision);
  // Sem horário definido, a janela e a contagem viriam de uma data de referência (ex.: meia-noite do último dia do mês).
  const launchWindow = exact ? formatWindow(launch.window.start, launch.window.end, { timeZone }) : null;
  const until = exact ? formatTimeUntil(launch.date, now) : null;
  const since = !exact || until ? null : formatTimeSince(launch.date, now);
  const pad = launch.launchpad;

  return (
    <SectionCard title="Resumo">
      <dl className="m-0 flex flex-col gap-[18px]">
        <InfoItem label="Data prevista">
          <time dateTime={launch.date}>{formatFullDate(launch.date, { timeZone, precision: launch.datePrecision })}</time>
          {precision && <span className="block text-[13px] font-normal text-ink-muted">Precisão: {precision}</span>}
        </InfoItem>

        {launchWindow && <InfoItem label="Janela">{launchWindow}</InfoItem>}
        {until && <InfoItem label="Faltam">{until}</InfoItem>}
        {since && <InfoItem label="Há">{since}</InfoItem>}
        {launch.mission?.orbit && <InfoItem label="Órbita">{launch.mission.orbit}</InfoItem>}
      </dl>

      <div className="border-t border-line pt-4">
        <dl className="m-0">
          <InfoItem label="Plataforma">
            {pad.name}
            {pad.location && <span className="block font-normal text-ink-soft">{pad.location}</span>}
          </InfoItem>
        </dl>
      </div>
    </SectionCard>
  );
}
