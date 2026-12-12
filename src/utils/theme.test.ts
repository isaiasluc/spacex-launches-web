import { afterEach, describe, expect, it } from 'vitest';
import { mockSystemTheme } from '../test/matchMedia';
import { applyTheme, getStoredTheme, getSystemTheme, storeTheme, THEME_STORAGE_KEY } from './theme';

afterEach(() => {
  localStorage.clear();
});

describe('theme', () => {
  it('sem escolha salva, getStoredTheme devolve null', () => {
    expect(getStoredTheme()).toBeNull();
  });

  it('guarda e lê a escolha manual', () => {
    storeTheme('dark');

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(getStoredTheme()).toBe('dark');
  });

  it('ignora um valor salvo inválido', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'roxo');

    expect(getStoredTheme()).toBeNull();
  });

  it('lê o tema do sistema', () => {
    mockSystemTheme('dark');
    expect(getSystemTheme()).toBe('dark');

    mockSystemTheme('light');
    expect(getSystemTheme()).toBe('light');
  });

  it('applyTheme marca o <html> com o tema e o color-scheme', () => {
    applyTheme('dark');

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });
});
