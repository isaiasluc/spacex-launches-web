import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useNow } from './useNow';

describe('useNow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-10T17:46:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('atualiza a hora a cada intervalo e para ao desmontar', () => {
    const { result, unmount } = renderHook(() => useNow(60_000));
    expect(result.current.toISOString()).toBe('2026-12-10T17:46:00.000Z');

    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current.toISOString()).toBe('2026-12-10T17:47:00.000Z');

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
