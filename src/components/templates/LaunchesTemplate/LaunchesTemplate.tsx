import type { ReactNode } from 'react';

export interface LaunchesTemplateProps {
  /** Avisos no topo da página, ex.: dados desatualizados. Opcional. */
  notice?: ReactNode;
  /** Destaque: o próximo ou o último lançamento. */
  hero: ReactNode;
  /** Lista dos demais lançamentos. */
  list: ReactNode;
}

/**
 * Disposição das páginas de lançamentos (template): avisos, destaque no topo e a lista abaixo.
 * Usado por Próximos e Passados. Não conhece dados: recebe cada parte já pronta.
 */
export function LaunchesTemplate({ notice, hero, list }: LaunchesTemplateProps) {
  return (
    <div className="flex flex-col gap-12">
      {notice ? <div className="-mb-6">{notice}</div> : null}
      {hero}
      {list}
    </div>
  );
}
