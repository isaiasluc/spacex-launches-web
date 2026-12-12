import { useFeatureFlagVariantKey } from '@posthog/react';
import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HERO_IMAGE_FLAG } from '../analytics/experiments';
import { useHeroImageVariant } from './useHeroImageVariant';

vi.mock('@posthog/react', () => ({ useFeatureFlagVariantKey: vi.fn() }));

const flagMock = vi.mocked(useFeatureFlagVariantKey);

afterEach(() => {
  flagMock.mockReset();
});

describe('useHeroImageVariant', () => {
  it('lê a flag do experimento no PostHog', () => {
    flagMock.mockReturnValue('control');
    renderHook(() => useHeroImageVariant());

    expect(flagMock).toHaveBeenCalledWith(HERO_IMAGE_FLAG);
  });

  it('devolve "test" quando o PostHog sorteia a variante B', () => {
    flagMock.mockReturnValue('test');

    expect(renderHook(() => useHeroImageVariant()).result.current).toBe('test');
  });

  it.each([
    ['a variante control', 'control'],
    ['flags ainda carregando (ou PostHog desligado)', undefined],
    ['flag desligada', false],
    ['um valor inesperado', 'outra-variante'],
  ])('com %s fica no "control"', (_, value) => {
    flagMock.mockReturnValue(value);

    expect(renderHook(() => useHeroImageVariant()).result.current).toBe('control');
  });
});
