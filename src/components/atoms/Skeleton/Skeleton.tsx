export interface SkeletonProps {
  className?: string;
}

/** Bloco cinza animado que ocupa o lugar do conteúdo enquanto carrega (átomo). Escondido de leitores de tela. */
export function Skeleton({ className = '' }: SkeletonProps) {
  return <div aria-hidden="true" className={`animate-pulse rounded-md bg-placeholder ${className}`} />;
}
