import { Skeleton } from '../../atoms';

/** Cartão vazio no formato do LaunchCard, para o carregamento (molécula). */
export function LaunchCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[22px]">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="mt-auto h-6 w-24 rounded-full" />
    </div>
  );
}
