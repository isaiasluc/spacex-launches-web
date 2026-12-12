/**
 * Números e medidas em pt-BR. Todas as funções aceitam null e devolvem null,
 * para os componentes decidirem o que mostrar quando a LL2 não informa o valor.
 */

const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

/** 22800 → "22.800"; 3.65 → "3,65". */
export function formatNumber(value: number | null | undefined): string | null {
  return value === null || value === undefined ? null : nf.format(value);
}

/** Valor com unidade: (70, "m") → "70 m"; (22800, "kg") → "22.800 kg". */
export function formatMeasure(value: number | null | undefined, unit: string): string | null {
  const number = formatNumber(value);
  return number === null ? null : `${number} ${unit}`;
}
