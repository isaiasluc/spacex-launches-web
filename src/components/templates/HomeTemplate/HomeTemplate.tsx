import type { ReactNode } from 'react';

export interface HomeTemplateProps {
  /** Destaque do próximo lançamento. */
  hero: ReactNode;
  /** Seção de próximos lançamentos. */
  upcoming: ReactNode;
  /** Seção de lançamentos passados. */
  past: ReactNode;
}

/**
 * Disposição da página inicial (template): destaque no topo, depois próximos e passados.
 * Não conhece dados: recebe cada parte já pronta. Define as âncoras #proximos e #passados do menu.
 */
export function HomeTemplate({ hero, upcoming, past }: HomeTemplateProps) {
  return (
    <div className="flex flex-col gap-12">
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
