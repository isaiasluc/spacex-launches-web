import type { ReactNode } from 'react';

export interface LaunchDetailTemplateProps {
  /** Link "Voltar", no topo. */
  back: ReactNode;
  /** Avisos, ex.: dados desatualizados. Opcional. */
  notice?: ReactNode;
  /** Cabeçalho: imagem, selos, nome e descrição. */
  header: ReactNode;
  /** Coluna principal: as seções de conteúdo (foguete, boosters...). */
  main: ReactNode;
  /** Coluna lateral: o resumo. No celular, vai para baixo da coluna principal. */
  aside: ReactNode;
}

/**
 * Disposição da página de detalhes (template): voltar, aviso, cabeçalho e duas colunas.
 * As colunas usam flex-wrap: a principal cresce e a lateral fica com ~300px; sem espaço para as duas,
 * a lateral desce, sem precisar de breakpoint.
 */
export function LaunchDetailTemplate({ back, notice, header, main, aside }: LaunchDetailTemplateProps) {
  return (
    <article className="flex flex-col gap-8">
      <div className="-mb-4 flex flex-col gap-4">
        {back}
        {notice}
      </div>

      {header}

      <div className="flex flex-wrap items-start gap-7">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-7">{main}</div>
        <aside aria-label="Resumo do lançamento" className="min-w-0 flex-[1_1_300px]">
          {aside}
        </aside>
      </div>
    </article>
  );
}
