import type { ReactNode } from 'react';

export interface HomeTemplateProps {
  /** Avisos no topo da página, ex.: dados desatualizados. Opcional. */
  notice?: ReactNode;
  /** Destaque do próximo lançamento. */
  hero: ReactNode;
  /** Seção de próximos lançamentos. */
  upcoming: ReactNode;
  /** Seção de lançamentos passados. */
  past: ReactNode;
}

/**
 * Disposição da página inicial (template): avisos, destaque no topo, depois próximos e passados.
 * Não conhece dados: recebe cada parte já pronta. Define as âncoras #proximos e #passados do menu.
 */
export function HomeTemplate({ notice, hero, upcoming, past }: HomeTemplateProps) {
  return (
    <div className="flex flex-col gap-12">
      {notice ? <div className="-mb-6">{notice}</div> : null}
      {hero}
      <div id="proximos" className="scroll-mt-6">
        {upcoming}
      </div>
      <div id="passados" className="scroll-mt-6">
        {past}
      </div>
    </div>
  );
}
