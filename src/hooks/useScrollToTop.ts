import { useEffect } from 'react';
import { useLocation } from 'react-router';

/**
 * Leva a página ao topo sempre que a rota muda.
 * O BrowserRouter mantém a rolagem da página anterior: sem isso, clicar num cartão no fim
 * da lista abriria o detalhe já rolado para baixo.
 */
export function useScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
}
