import { useFeatureFlagVariantKey } from '@posthog/react';
import { HERO_IMAGE_FLAG, type HeroImageVariant } from '../analytics/experiments';

/**
 * Variante do teste A/B do destaque para este visitante.
 * O PostHog sorteia a variante uma vez por visitante e mantém a mesma nas próximas visitas.
 * Ler a flag por este hook também registra a exposição ($feature_flag_called), que o experimento usa para contar quem viu cada versão.
 * Enquanto as flags não chegam, ou sem PostHog (sem chave, nos testes), fica no control: ninguém vê uma versão que não existia.
 */
export function useHeroImageVariant(): HeroImageVariant {
  const variant = useFeatureFlagVariantKey(HERO_IMAGE_FLAG);
  return variant === 'test' ? 'test' : 'control';
}
