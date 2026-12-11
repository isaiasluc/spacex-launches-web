import type { Booster } from '../../../api/types';
import { formatMeasure } from '../../../utils/number';
import { getLandingInfo } from '../../../utils/status';
import { Badge } from '../../atoms';
import { SectionCard } from '../../molecules';

export interface BoostersSectionProps {
  boosters: Booster[];
}

/** Seção dos boosters e pousos (organismo). Falcon 9 tem 1 booster; Falcon Heavy tem 3. */
export function BoostersSection({ boosters }: BoostersSectionProps) {
  const title = boosters.length > 1 ? 'Boosters e pousos' : 'Booster e pouso';

  if (boosters.length === 0) {
    return (
      <SectionCard title={title}>
        <p className="m-0 text-ink-soft">A fonte dos dados não informa o booster deste lançamento.</p>
      </SectionCard>
    );
  }

  return (
    <SectionCard title={title}>
      <ul className="m-0 flex list-none flex-col gap-6 p-0">
        {boosters.map((booster, index) => (
          <li key={`${booster.serialNumber ?? 'booster'}-${index}`}>
            <BoosterItem booster={booster} />
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function BoosterItem({ booster }: { booster: Booster }) {
  const { landing } = booster;
  const result = getLandingInfo(landing);
  const flight = [
    booster.flightNumber ? `${booster.flightNumber}º voo` : null,
    booster.reused === true ? 'reutilizado' : booster.reused === false ? 'novo' : null,
  ]
    .filter(Boolean)
    .join(' · ');
  const place = landing?.location
    ? `${landing.location}${landing.locationAbbrev ? ` (${landing.locationAbbrev})` : ''}`
    : null;
  const details = [landing?.type, formatMeasure(landing?.downrangeKm, 'km da plataforma')].filter(Boolean).join(' · ');

  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="flex flex-col gap-0.5 rounded-[14px] bg-primary-soft px-[22px] py-[18px] text-primary-strong">
        <span className="text-[13px] font-semibold">{booster.type ?? 'Booster'}</span>
        <span className="text-[30px] font-extrabold">{booster.serialNumber ?? '—'}</span>
        {flight && <span className="text-[13px]">{flight}</span>}
      </div>

      <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-1.5">
        {landing?.attempt === false ? (
          <span className="text-base font-bold">Sem tentativa de pouso</span>
        ) : (
          <>
            <span className="text-base font-bold">{place ? `Pouso: ${place}` : 'Pouso'}</span>
            {details && <span className="text-sm text-ink-soft">{details}</span>}
            {landing?.description && <span className="text-sm text-ink-soft">{landing.description}</span>}
          </>
        )}
        <Badge tone={result.tone} className="mt-1">
          {result.label}
        </Badge>
      </div>
    </div>
  );
}
