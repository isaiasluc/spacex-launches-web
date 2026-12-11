import type { AnchorHTMLAttributes } from 'react';

export interface ExternalLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'target' | 'rel'> {
  href: string;
}

/**
 * Link para fora do site (átomo): abre em nova aba, sem dar à outra página acesso a esta (rel="noreferrer"),
 * e avisa isso a leitores de tela.
 */
export function ExternalLink({ children, className = '', ...props }: ExternalLinkProps) {
  return (
    <a
      target="_blank"
      rel="noreferrer"
      className={`inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:text-primary-strong hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${className}`}
      {...props}
    >
      {children}
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M7 17L17 7M9 7h8v8" />
      </svg>
      <span className="sr-only">, abre em nova aba</span>
    </a>
  );
}
