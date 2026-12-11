import type { RocketDetails } from '../../../api/types';
import { formatFullDate } from '../../../utils/date';
import { formatMeasure, formatUsdCompact } from '../../../utils/number';
import { ExternalLink } from '../../atoms';
import { SectionCard, StatTile } from '../../molecules';

export interface RocketSectionProps {
  rocket: RocketDetails | null;
}

/** Seção do foguete (organismo): fabricante, se é reutilizável, números principais, descrição e link. */
export function RocketSection({ rocket }: RocketSectionProps) {
  if (!rocket) {
    return (
      <SectionCard title="Foguete">
        <p className="m-0 text-ink-soft">A fonte dos dados não informa detalhes deste foguete.</p>
      </SectionCard>
    );
  }

  const subtitle = [rocket.name, rocket.manufacturer, rocket.reusable ? 'reutilizável' : null].filter(Boolean).join(' · ');
  // A data do primeiro voo vem sem hora ("2018-05-11"): formatar em UTC evita que vire o dia anterior no Brasil.
  const maidenFlight = rocket.maidenFlight ? formatFullDate(rocket.maidenFlight, { precision: 'Day', timeZone: 'UTC' }) : null;

  return (
    <SectionCard title="Foguete" subtitle={subtitle}>
      <dl className="m-0 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
        <StatTile label="Altura" value={formatMeasure(rocket.heightMeters, 'm')} />
        <StatTile label="Diâmetro" value={formatMeasure(rocket.diameterMeters, 'm')} />
        <StatTile label="Massa" value={formatMeasure(rocket.launchMassTonnes, 't')} />
        <StatTile label="Carga para LEO" value={formatMeasure(rocket.leoCapacityKg, 'kg')} />
        <StatTile label="Carga para GTO" value={formatMeasure(rocket.gtoCapacityKg, 'kg')} />
        <StatTile label="Custo" value={formatUsdCompact(rocket.launchCostUsd)} />
      </dl>

      {(rocket.description || maidenFlight) && (
        <p className="m-0 text-[15px] leading-relaxed text-ink-soft">
          {rocket.description}
          {rocket.description && maidenFlight ? ' ' : null}
          {maidenFlight && <>Primeiro voo em {maidenFlight}.</>}
        </p>
      )}

      {rocket.wikiUrl && (
        <ExternalLink href={rocket.wikiUrl} className="self-start">
          Ver na Wikipédia
        </ExternalLink>
      )}
    </SectionCard>
  );
}
