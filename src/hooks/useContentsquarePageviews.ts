import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { trackContentsquarePageview } from '../analytics/contentsquare';

/**
 * Registra no Contentsquare cada troca de rota do React Router.
 * A primeira página o próprio tag já conta ao carregar, então só as navegações seguintes são enviadas.
 * Compara com o último caminho enviado para não contar duas vezes quando o StrictMode repete o efeito.
 */
export function useContentsquarePageviews() {
  const { pathname, search, hash } = useLocation();
  const path = pathname + search + hash;
  const lastPath = useRef(path);

  useEffect(() => {
    if (path === lastPath.current) return;
    lastPath.current = path;
    trackContentsquarePageview(path);
  }, [path]);
}
