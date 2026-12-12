import posthog from 'posthog-js';
import { POSTHOG_HOST, POSTHOG_KEY } from '../config/env';

/**
 * Liga o PostHog (eventos e feature flags do teste A/B).
 * Sem VITE_POSTHOG_KEY não faz nada: o app roda igual, sem enviar dados, e todo mundo vê o controle.
 * Fica fora do React para iniciar uma vez só (o StrictMode monta os componentes duas vezes em dev).
 */
export function initPostHog() {
  if (!POSTHOG_KEY) return;

  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    // Fixa o pacote de padrões do SDK nesta data (inclui $pageview a cada troca de rota no history).
    defaults: '2026-08-30',
    // Visitante anônimo não vira "pessoa" no PostHog: o teste só precisa do distinct_id.
    person_profiles: 'identified_only',
  });
}

export { posthog };
