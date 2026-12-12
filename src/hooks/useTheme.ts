import { useCallback, useEffect, useState } from 'react';
import { applyTheme, DARK_SCHEME_QUERY, getStoredTheme, getSystemTheme, storeTheme, type Theme } from '../utils/theme';

/**
 * Tema da página. Sem escolha salva, segue o sistema (e acompanha se ele mudar com a página aberta).
 * Depois de um clique no botão, a escolha fica no localStorage e passa a valer sobre o sistema.
 */
export function useTheme() {
  const [storedTheme, setStoredTheme] = useState<Theme | null>(getStoredTheme);
  const [systemTheme, setSystemTheme] = useState<Theme>(getSystemTheme);

  useEffect(() => {
    const media = window.matchMedia?.(DARK_SCHEME_QUERY);
    if (!media) return;
    const onChange = (event: MediaQueryListEvent) => setSystemTheme(event.matches ? 'dark' : 'light');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const theme = storedTheme ?? systemTheme;

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    storeTheme(next);
    setStoredTheme(next);
  }, [theme]);

  return { theme, toggleTheme };
}
