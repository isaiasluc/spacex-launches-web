import { useEffect } from 'react';
import { useLocation } from 'react-router';

/**
 * Rola até o elemento do `#hash` da URL sempre que ele muda (ex.: /#passados).
 * Na navegação dentro do app o React Router não faz isso sozinho, como o navegador faz num link comum.
 * Sem hash, não mexe na rolagem.
 */
export function useScrollToHash() {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash, pathname]);
}
