import { describe, expect, it } from 'vitest';
import { mockSystemTheme } from './test/matchMedia';
import { THEME_STORAGE_KEY } from './utils/theme';
// ?raw: o Vite entrega o arquivo como texto.
import indexHtml from '../index.html?raw';

/** Roda o script do index.html que aplica o tema antes do React (para a página não piscar). */
function runThemeInitScript() {
  const script = indexHtml.match(/<script id="theme-init">([\s\S]*?)<\/script>/)?.[1];
  if (!script) throw new Error('script theme-init não encontrado no index.html');
  new Function(script)();
}

const html = document.documentElement;

describe('script de tema do index.html', () => {
  it('sem escolha salva, usa o tema do sistema', () => {
    mockSystemTheme('dark');

    runThemeInitScript();

    expect(html).toHaveAttribute('data-theme', 'dark');
    expect(html.style.colorScheme).toBe('dark');
  });

  it('a escolha salva vale sobre o sistema', () => {
    mockSystemTheme('dark');
    localStorage.setItem(THEME_STORAGE_KEY, 'light');

    runThemeInitScript();

    expect(html).toHaveAttribute('data-theme', 'light');
  });

  it('valor salvo inválido cai no sistema', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'roxo');

    runThemeInitScript();

    expect(html).toHaveAttribute('data-theme', 'light');
  });
});
