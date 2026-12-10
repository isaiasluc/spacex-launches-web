import { useId, useState } from 'react';
import type { Launch } from '../../../api/types';
import { Button } from '../../atoms';
import { ErrorState, LaunchCard, LaunchCardSkeleton } from '../../molecules';

export interface LaunchGridSectionProps {
  title: string;
  launches: Launch[] | undefined;
  variant: 'upcoming' | 'past';
  /** Quantos cartões aparecem antes de "Ver todos". Padrão: 3 (uma linha no desktop). */
  initialCount?: number;
  isPending?: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyMessage?: string;
  /** Âncora da seção, ex.: "proximos" para o link do cabeçalho. */
  id?: string;
  timeZone?: string;
}

const GRID = 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3';

/**
 * Seção com título e grade de cartões (organismo).
 * Mostra `initialCount` cartões; "Ver todos (N)" abre o resto ali mesmo, sem trocar de página.
 */
export function LaunchGridSection({
  title,
  launches,
  variant,
  initialCount = 3,
  isPending,
  error,
  onRetry,
  emptyMessage = 'Nenhum lançamento encontrado.',
  id,
  timeZone,
}: LaunchGridSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const titleId = useId();
  const gridId = useId();

  const total = launches?.length ?? 0;
  const visible = expanded ? launches : launches?.slice(0, initialCount);
  const canExpand = !isPending && !error && total > initialCount;

  return (
    <section id={id} aria-labelledby={titleId} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={titleId} className="m-0 text-[26px] font-extrabold tracking-tight">
          {title}
        </h2>
        {canExpand && (
          <Button variant="link" aria-expanded={expanded} aria-controls={gridId} onClick={() => setExpanded((v) => !v)}>
            {expanded ? 'Mostrar menos' : `Ver todos (${total})`}
          </Button>
        )}
      </div>

      {isPending ? (
        <div aria-busy="true" aria-label={`Carregando ${title.toLowerCase()}`} className={GRID}>
          {Array.from({ length: initialCount }, (_, i) => (
            <LaunchCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={onRetry} />
      ) : total === 0 ? (
        <p className="m-0 rounded-2xl border border-dashed border-line p-6 text-ink-soft">{emptyMessage}</p>
      ) : (
        <ul id={gridId} className={`m-0 list-none p-0 ${GRID}`}>
          {visible?.map((launch) => (
            <li key={launch.id} className="flex">
              <LaunchCard launch={launch} variant={variant} timeZone={timeZone} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
