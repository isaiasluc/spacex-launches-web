import { useFeatureFlagVariantKey } from '@posthog/react';
import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetContentsquareVariables } from '../analytics/contentsquare';
import { HERO_IMAGE_FLAG } from '../analytics/experiments';
import { useHeroImageVariant } from './useHeroImageVariant';

vi.mock('@posthog/react', () => ({ useFeatureFlagVariantKey: vi.fn() }));

const flagMock = vi.mocked(useFeatureFlagVariantKey);

afterEach(() => {
  flagMock.mockReset();
  resetContentsquareVariables();
  delete window._uxa;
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

  describe('envio da variante ao Contentsquare', () => {
    it.each(['control', 'test'])('envia "%s" uma vez quando o sorteio chega', (value) => {
      window._uxa = [];
      flagMock.mockReturnValue(value);

      renderHook(() => useHeroImageVariant()).unmount();
      renderHook(() => useHeroImageVariant());

      expect(window._uxa).toEqual([['trackDynamicVariable', { key: 'hero_image_variant', value }]]);
    });

    it.each([
      ['flags carregando', undefined],
      ['flag desligada', false],
      ['valor inesperado', 'outra-variante'],
    ])('não envia nada com %s', (_, value) => {
      window._uxa = [];
      flagMock.mockReturnValue(value);
      renderHook(() => useHeroImageVariant());

      expect(window._uxa).toEqual([]);
    });

    it('não envia quando o tag não foi iniciado (sem ID)', () => {
      flagMock.mockReturnValue('test');
      renderHook(() => useHeroImageVariant());

      expect(window._uxa).toBeUndefined();
    });
  });
});
