import { Skeleton } from '../../atoms';

const CARD = 'flex flex-col gap-5 rounded-2xl border border-line bg-surface p-6 sm:p-7';

/**
 * Esqueleto da página de detalhes (organismo): mesmo formato do conteúdo real
 * (imagem, título, seções e resumo), para a página não "pular" quando os dados chegam.
 */
export function LaunchDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando o lançamento" className="flex flex-col gap-8">
      <Skeleton className="aspect-video rounded-[20px] sm:aspect-[3/1]" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-6 w-48 rounded-full" />
        <Skeleton className="h-11 w-3/4" />
        <Skeleton className="h-5 w-2/3" />
      </div>
      <div className="flex flex-wrap items-start gap-7">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-7">
          <div className={CARD}>
            <Skeleton className="h-7 w-32" />
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-[76px] rounded-xl" />
              ))}
            </div>
          </div>
          <div className={CARD}>
            <Skeleton className="h-7 w-44" />
            <Skeleton className="h-24 w-full rounded-[14px]" />
          </div>
        </div>
        <div className={`${CARD} min-w-0 flex-[1_1_300px]`}>
          <Skeleton className="h-7 w-28" />
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      </div>
    </div>
  );
}
