export type Theme = 'light' | 'dark';

/** Chave no localStorage. O script do index.html usa a mesma (ele roda antes do React). */
export const THEME_STORAGE_KEY = 'theme';
export const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

/** Escolha manual salva, ou null se o visitante nunca clicou no botão (aí vale o sistema). */
export function getStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    // localStorage pode estar bloqueado (aba anônima de alguns navegadores): segue o sistema.
    return null;
  }
}

export function storeTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Sem localStorage a escolha vale só até recarregar a página.
  }
}

/** Tema do sistema operacional/navegador. */
export function getSystemTheme(): Theme {
  return window.matchMedia?.(DARK_SCHEME_QUERY).matches ? 'dark' : 'light';
}

/** Liga o tema na página: as cores vêm dos tokens de src/index.css, trocados por [data-theme='dark']. */
export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  // Barras de rolagem, campos e afins do navegador também ficam no tema certo.
  root.style.colorScheme = theme;
}
