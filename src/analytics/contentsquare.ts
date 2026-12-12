import { CONTENTSQUARE_TAG_ID } from '../config/env';

/** Fila de comandos do tag do Contentsquare (antigo Hotjar). Funciona antes mesmo do script terminar de carregar. */
type UxaCommand = [string, ...unknown[]];

declare global {
  interface Window {
    _uxa?: UxaCommand[];
  }
}

/** Caminho enviado ao Contentsquare: o hash vira query (?__) porque é assim que a ferramenta agrupa as páginas. */
function currentPath() {
  return window.location.pathname + window.location.hash.replace('#', '?__');
}

/**
 * Liga o Contentsquare (gravações de sessão e mapas de calor).
 * Sem VITE_CONTENTSQUARE_TAG_ID não faz nada: o app roda igual, sem enviar dados.
 * Fica fora do React para iniciar uma vez só, igual ao PostHog.
 */
export function initContentsquare() {
  if (!CONTENTSQUARE_TAG_ID || document.getElementById('contentsquare-tag')) return;

  window._uxa = window._uxa || [];
  // A primeira página é registrada pelo próprio tag quando carrega; setPath só garante o mesmo formato de caminho.
  window._uxa.push(['setPath', currentPath()]);

  const script = document.createElement('script');
  script.id = 'contentsquare-tag';
  script.async = true;
  script.src = `https://t.contentsquare.net/uxa/${CONTENTSQUARE_TAG_ID}.js`;
  document.head.appendChild(script);
}

/**
 * Avisa o Contentsquare de uma troca de página feita sem recarregar (navegação da SPA).
 * Só envia se o tag foi iniciado: sem o ID, a fila não existe e nada é registrado.
 */
export function trackContentsquarePageview(path: string) {
  window._uxa?.push(['trackPageview', path.replace('#', '?__')]);
}
