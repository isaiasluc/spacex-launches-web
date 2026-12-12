import { useFeatureFlagVariantKey } from '@posthog/react';
import { useEffect } from 'react';
import { trackContentsquareVariable } from '../analytics/contentsquare';
import { HERO_IMAGE_FLAG, HERO_IMAGE_VARIANT_CS_VAR, type HeroImageVariant } from '../analytics/experiments';

/**
 * Variante do teste A/B do destaque para este visitante.
 * O PostHog sorteia a variante uma vez por visitante e mantém a mesma nas próximas visitas.
 * Ler a flag por este hook também registra a exposição ($feature_flag_called), que o experimento usa para contar quem viu cada versão.
 * Enquanto as flags não chegam, ou sem PostHog (sem chave, nos testes), fica no control: ninguém vê uma versão que não existia.
 * Quando o sorteio chega, a variante vai também para o Contentsquare, para filtrar as gravações por versão.
 */
export function useHeroImageVariant(): HeroImageVariant {
  const variant = useFeatureFlagVariantKey(HERO_IMAGE_FLAG);
  const assigned = variant === 'control' || variant === 'test' ? variant : undefined;

  useEffect(() => {
    // Só a variante sorteada de fato: o "control" provisório do carregamento rotularia errado quem cair no test.
    if (assigned) trackContentsquareVariable(HERO_IMAGE_VARIANT_CS_VAR, assigned);
  }, [assigned]);

  return assigned ?? 'control';
}
