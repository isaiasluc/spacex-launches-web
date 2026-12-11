export interface ProbabilityMeterProps {
  /** De 0 a 100. */
  value: number;
  label: string;
}

/** Barra de porcentagem com o número ao lado (molécula), ex.: chance de clima favorável. */
export function ProbabilityMeter({ value, label }: ProbabilityMeterProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className="flex items-center gap-2.5">
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        className="h-2 flex-1 overflow-hidden rounded-full bg-line"
      >
        <div className="h-full rounded-full bg-success-fg" style={{ width: `${clamped}%` }} />
      </div>
      <span className="text-sm font-bold text-ink">{clamped}%</span>
    </div>
  );
}
