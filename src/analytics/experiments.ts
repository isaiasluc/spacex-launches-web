/**
 * Teste A/B do destaque (LaunchHero) nas páginas Próximos e Passados.
 * A chave e as variantes precisam ser iguais às do experimento criado no PostHog.
 */
export const HERO_IMAGE_FLAG = 'hero-image';

/** control (A): destaque com a foto do lançamento, como sempre foi. test (B): destaque sem a foto. */
export type HeroImageVariant = 'control' | 'test';

/**
 * Conversão do teste: clique em "Ver detalhes" no destaque. É a métrica do experimento no PostHog.
 * Propriedades: kind ("upcoming" ou "past") e launch_id. A variante não precisa ir junto:
 * o PostHog liga o evento à variante pelo visitante (distinct_id) que foi exposto à flag.
 */
export const HERO_DETAILS_CLICKED_EVENT = 'hero_details_clicked';

/**
 * Nome da variável dinâmica com a variante do destaque no Contentsquare (antigo Hotjar).
 * Serve para filtrar as gravações de sessão por variante e ver como as pessoas usam cada versão.
 */
export const HERO_IMAGE_VARIANT_CS_VAR = 'hero_image_variant';
