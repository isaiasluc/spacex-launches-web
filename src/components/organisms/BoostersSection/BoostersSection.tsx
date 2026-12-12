import type { Booster } from '../../../api/types';
import { getLandingInfo } from '../../../utils/status';
import { Badge } from '../../atoms';
import { SectionCard } from '../../molecules';

export interface BoostersSectionProps {
  /** Primeiro estágio. A API devolve um só (no Falcon Heavy, o central). */
  booster: Booster | null;
}

/** Seção do booster e do pouso (organismo). */
export function BoostersSection({ booster }: BoostersSectionProps) {
  if (!booster) {
    return (
      <SectionCard title="Booster e pouso">
        <p className="m-0 text-ink-soft">A fonte dos dados não informa o booster deste lançamento.</p>
      </SectionCard>
    );
  }

  const { landing } = booster;
  const result = getLandingInfo(landing);
  const flight = [
    booster.flightNumber ? `${booster.flightNumber}º voo` : null,
    booster.reused === true ? 'reutilizado' : booster.reused === false ? 'novo' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <SectionCard title="Booster e pouso">
      <div className="flex flex-wrap items-center gap-5">
        <div className="flex flex-col gap-0.5 rounded-[14px] bg-primary-soft px-[22px] py-[18px] text-primary-strong">
          <span className="text-[13px] font-semibold">Booster</span>
          <span className="text-[30px] font-extrabold">{booster.serial ?? '—'}</span>
          {flight && <span className="text-[13px]">{flight}</span>}
        </div>

        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-1.5">
          {landing?.attempt === false ? (
            <span className="text-base font-bold">Sem tentativa de pouso</span>
          ) : (
            <>
              <span className="text-base font-bold">{landing?.location ? `Pouso: ${landing.location}` : 'Pouso'}</span>
              {landing?.type && <span className="text-sm text-ink-soft">{landing.type}</span>}
            </>
          )}
          <Badge tone={result.tone} className="mt-1">
            {result.label}
          </Badge>
        </div>
      </div>
    </SectionCard>
  );
}
