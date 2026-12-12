import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mockSystemTheme } from '../test/matchMedia';
import { THEME_STORAGE_KEY } from '../utils/theme';
import { useTheme } from './useTheme';

const html = document.documentElement;

describe('useTheme', () => {
  it('sem escolha salva, segue o sistema', () => {
    mockSystemTheme('dark');

    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe('dark');
    expect(html).toHaveAttribute('data-theme', 'dark');
  });

  it('acompanha o sistema se ele mudar com a página aberta', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');

    act(() => mockSystemTheme('dark'));

    expect(result.current.theme).toBe('dark');
    expect(html).toHaveAttribute('data-theme', 'dark');
  });

  it('a escolha salva vale sobre o sistema', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    mockSystemTheme('dark');

    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe('light');
  });

  it('toggleTheme alterna, salva a escolha e deixa de seguir o sistema', () => {
    const { result } = renderHook(() => useTheme());

    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(html).toHaveAttribute('data-theme', 'dark');

    act(() => mockSystemTheme('light'));
    expect(result.current.theme).toBe('dark');

    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });
});
