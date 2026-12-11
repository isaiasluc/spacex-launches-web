import { useId, type ReactNode } from 'react';

export interface SectionCardProps {
  title: string;
  /** Texto curto ao lado do título, ex.: "Falcon 9 Block 5 · SpaceX · reutilizável". */
  subtitle?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Cartão branco com título (molécula). Base das seções da página de detalhes. */
export function SectionCard({ title, subtitle, children, className = '' }: SectionCardProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className={`flex flex-col gap-5 rounded-2xl border border-line bg-surface p-6 sm:p-7 ${className}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={titleId} className="m-0 text-[22px] font-extrabold">
          {title}
        </h2>
        {subtitle && <span className="text-sm text-ink-muted">{subtitle}</span>}
      </div>
      {children}
    </section>
  );
}
