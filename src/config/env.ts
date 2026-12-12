/** URL base da spacex-launches-api. Sem barra no final. */
export const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

/** Chave do projeto no PostHog (teste A/B). Vazia: o PostHog não é iniciado e todos veem o controle. */
export const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY?.trim() ?? '';

/** Endereço da região do projeto no PostHog (EUA ou Europa). */
export const POSTHOG_HOST = import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com';

/** ID do tag do Contentsquare (antigo Hotjar). Vazio: o script não é carregado. */
export const CONTENTSQUARE_TAG_ID = import.meta.env.VITE_CONTENTSQUARE_TAG_ID?.trim() ?? '';
