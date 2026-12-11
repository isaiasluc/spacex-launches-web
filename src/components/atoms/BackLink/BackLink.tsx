import type { MouseEvent, ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';

export interface BackLinkProps {
  /** Para onde ir quando não há página anterior no app (ex.: link aberto direto). Padrão: "/". */
  fallback?: string;
  children: ReactNode;
}

/**
 * Link "Voltar" (átomo).
 * Se a pessoa veio de outra página do app, volta para ela (Próximos ou Passados) como o botão do navegador.
 * Se abriu o link direto, vai para `fallback`. É um <Link> de verdade: funciona com teclado e "abrir em nova aba".
 */
export function BackLink({ fallback = '/', children }: BackLinkProps) {
  const navigate = useNavigate();
  const location = useLocation();
  // "default" é a chave da primeira entrada do histórico do app: não há para onde voltar dentro dele.
  const hasAppHistory = location.key !== 'default';

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    // Ctrl/Cmd+clique e botão do meio continuam abrindo o fallback em nova aba.
    if (!hasAppHistory || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    void navigate(-1);
  }

  return (
    <Link
      to={fallback}
      onClick={handleClick}
      className="inline-flex min-h-11 items-center gap-1.5 self-start text-[15px] font-semibold text-primary no-underline hover:text-primary-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M15 18l-6-6 6-6" />
      </svg>
      {children}
    </Link>
  );
}
