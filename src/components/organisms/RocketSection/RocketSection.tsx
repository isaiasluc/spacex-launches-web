import type { RocketSpecs } from '../../../api/types';
import { formatMeasure } from '../../../utils/number';
import { SectionCard, StatTile } from '../../molecules';

export interface RocketSectionProps {
  /** Nome do foguete, ex.: "Falcon 9 Block 5". */
  name: string;
  specs: RocketSpecs;
}

/** Seção do foguete (organismo): se é reutilizável, números principais e descrição. */
export function RocketSection({ name, specs }: RocketSectionProps) {
  const subtitle = [name, specs.reusable ? 'reutilizável' : null].filter(Boolean).join(' · ');
  const stats = [
    { label: 'Altura', value: formatMeasure(specs.lengthM, 'm') },
    { label: 'Diâmetro', value: formatMeasure(specs.diameterM, 'm') },
    { label: 'Massa', value: formatMeasure(specs.launchMassT, 't') },
    { label: 'Empuxo', value: formatMeasure(specs.thrustKN, 'kN') },
    { label: 'Carga para LEO', value: formatMeasure(specs.leoCapacityKg, 'kg') },
    { label: 'Carga para GTO', value: formatMeasure(specs.gtoCapacityKg, 'kg') },
  ];
  const hasStats = stats.some((stat) => stat.value !== null);

  if (!hasStats && !specs.description) {
    return (
      <SectionCard title="Foguete" subtitle={subtitle}>
        <p className="m-0 text-ink-soft">A fonte dos dados não informa detalhes deste foguete.</p>
      </SectionCard>
    );
  }

  return (
    <SectionCard title="Foguete" subtitle={subtitle}>
      {hasStats && (
        <dl className="m-0 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
          {stats.map((stat) => (
            <StatTile key={stat.label} label={stat.label} value={stat.value} />
          ))}
        </dl>
      )}

      {specs.description && <p className="m-0 text-[15px] leading-relaxed text-ink-soft">{specs.description}</p>}
    </SectionCard>
  );
}
