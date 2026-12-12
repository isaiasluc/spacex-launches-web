/**
 * Teste A/B do destaque (LaunchHero) nas páginas Próximos e Passados.
 * A chave e as variantes precisam ser iguais às do experimento criado no PostHog.
 */
export const HERO_IMAGE_FLAG = 'hero-image';

/** control (A): destaque com a foto do lançamento, como sempre foi. test (B): destaque sem a foto. */
export type HeroImageVariant = 'control' | 'test';
