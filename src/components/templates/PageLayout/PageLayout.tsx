import type { ReactNode } from 'react';
import { useContentsquarePageviews } from '../../../hooks/useContentsquarePageviews';
import { useScrollToTop } from '../../../hooks/useScrollToTop';
import { SiteFooter, SiteHeader } from '../../organisms';

export interface PageLayoutProps {
  children: ReactNode;
}

/**
 * Estrutura comum a todas as páginas (template): cabeçalho, conteúdo e rodapé.
 * O rodapé fica sempre no fim da tela, mesmo com pouco conteúdo.
 */
export function PageLayout({ children }: PageLayoutProps) {
  useScrollToTop();
  useContentsquarePageviews();

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only rounded-lg bg-primary px-4 py-2 font-semibold text-on-primary focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10"
      >
        Pular para o conteúdo
      </a>
      <SiteHeader />
      <main id="conteudo" className="mx-auto w-full max-w-[1200px] flex-1 px-5 pt-8 pb-16 sm:px-10 sm:pt-10">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
