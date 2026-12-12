import type { Theme } from '../utils/theme';

type Listener = (event: MediaQueryListEvent) => void;

let prefersDark = false;
const listeners = new Set<Listener>();

/**
 * O jsdom não tem window.matchMedia. Este dublê responde a "(prefers-color-scheme: dark)"
 * e deixa o teste mudar o tema do sistema e avisar quem está ouvindo.
 */
export function installMatchMedia() {
  window.matchMedia = (query: string) =>
    ({
      media: query,
      get matches() {
        return query.includes('dark') ? prefersDark : !prefersDark;
      },
      onchange: null,
      addEventListener: (_type: string, listener: Listener) => listeners.add(listener),
      removeEventListener: (_type: string, listener: Listener) => listeners.delete(listener),
      addListener: (listener: Listener) => listeners.add(listener),
      removeListener: (listener: Listener) => listeners.delete(listener),
      dispatchEvent: () => true,
    }) as unknown as MediaQueryList;
}

/** Muda o tema do sistema e dispara o evento "change", como o navegador faz. */
export function mockSystemTheme(theme: Theme) {
  prefersDark = theme === 'dark';
  listeners.forEach((listener) => listener({ matches: prefersDark } as MediaQueryListEvent));
}

export function resetMatchMedia() {
  prefersDark = false;
  listeners.clear();
}
