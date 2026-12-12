import { useId, useState } from 'react';
import type { Launch } from '../../../api/types';
import { Button } from '../../atoms';
import { ErrorState, LaunchCard, LaunchCardSkeleton } from '../../molecules';

export interface LaunchGridSectionProps {
  title: string;
  /** Lançamentos já carregados. */
  launches: Launch[] | undefined;
  variant: 'upcoming' | 'past';
  /** Quantos cartões aparecem antes de "Ver mais". Padrão: 3 (uma linha no desktop). */
  initialCount?: number;
  /** Total da lista, contando o que ainda não foi carregado. Padrão: o tamanho de `launches`. */
  total?: number;
  /** Há mais lançamentos para buscar: com a grade aberta, aparece o botão "Ver mais". */
  hasMore?: boolean;
  /** Busca o próximo bloco. Também é o "Tentar de novo" quando essa busca falha. */
  onLoadMore?: () => void;
  /** O próximo bloco está a caminho. */
  isLoadingMore?: boolean;
  /** Erro ao buscar o próximo bloco. Os cartões já carregados continuam na tela. */
  loadMoreError?: unknown;
  isPending?: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyMessage?: string;
  timeZone?: string;
}

const GRID = 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3';

/**
 * Seção com título e grade de cartões (organismo).
 * Mostra `initialCount` cartões; "Ver mais (N)", no título, abre o que já foi carregado ali mesmo, sem trocar de página,
 * e "Ver mais", no fim da grade, busca o próximo bloco enquanto `hasMore`.
 */
export function LaunchGridSection({
  title,
  launches,
  variant,
  initialCount = 3,
  total: totalProp,
  hasMore = false,
  onLoadMore,
  isLoadingMore = false,
  loadMoreError,
  isPending,
  error,
  onRetry,
  emptyMessage = 'Nenhum lançamento encontrado.',
  timeZone,
}: LaunchGridSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const titleId = useId();
  const gridId = useId();

  const loaded = launches?.length ?? 0;
  // O total da API pode ficar defasado em relação ao que já chegou; nunca mostrar menos do que está na tela.
  const total = Math.max(totalProp ?? loaded, loaded);
  const visible = expanded ? launches : launches?.slice(0, initialCount);
  const canExpand = !isPending && !error && total > initialCount;
  const showFooter = expanded && canExpand && (hasMore || loaded < total);

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={titleId} className="m-0 text-[26px] font-extrabold tracking-tight">
          {title}
        </h2>
        {canExpand && (
          <Button variant="link" aria-expanded={expanded} aria-controls={gridId} onClick={() => setExpanded((v) => !v)}>
            {expanded ? 'Mostrar menos' : `Ver mais (${total})`}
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
      ) : loaded === 0 ? (
        <p className="m-0 rounded-2xl border border-dashed border-line p-6 text-ink-soft">{emptyMessage}</p>
      ) : (
        <ul id={gridId} aria-busy={isLoadingMore} className={`m-0 list-none p-0 ${GRID}`}>
          {visible?.map((launch) => (
            <li key={launch.id} className="flex">
              <LaunchCard launch={launch} variant={variant} timeZone={timeZone} />
            </li>
          ))}
        </ul>
      )}

      {showFooter && (
        <div className="flex flex-col items-center gap-3">
          {/* aria-live: o leitor de tela avisa quando o bloco novo chega. */}
          <p aria-live="polite" className="m-0 text-sm text-ink-soft">
            Mostrando {loaded} de {total}
          </p>
          {loadMoreError ? (
            <ErrorState error={loadMoreError} onRetry={onLoadMore} className="w-full" />
          ) : hasMore && onLoadMore ? (
            <Button variant="secondary" onClick={onLoadMore} disabled={isLoadingMore}>
              {isLoadingMore ? 'Carregando…' : 'Ver mais'}
            </Button>
          ) : null}
        </div>
      )}
    </section>
  );
}
