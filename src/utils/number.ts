/**
 * Números e medidas em pt-BR. Todas as funções aceitam null e devolvem null,
 * para os componentes decidirem o que mostrar quando a LL2 não informa o valor.
 */

const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
/** Coordenadas precisam de mais casas: 2 casas erram a posição em até ~1 km. */
const coordinateFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });

/** 22800 → "22.800"; 3.65 → "3,65". */
export function formatNumber(value: number | null | undefined): string | null {
  return value === null || value === undefined ? null : nf.format(value);
}

/** Valor com unidade: (70, "m") → "70 m"; (22800, "kg") → "22.800 kg". */
export function formatMeasure(value: number | null | undefined, unit: string): string | null {
  const number = formatNumber(value);
  return number === null ? null : `${number} ${unit}`;
}

/** Dólares de forma curta: 52000000 → "US$ 52 mi"; 1500000000 → "US$ 1,5 bi"; 850000 → "US$ 850 mil". */
export function formatUsdCompact(value: number | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const units: [number, string][] = [
    [1e9, 'bi'],
    [1e6, 'mi'],
    [1e3, 'mil'],
  ];
  for (const [size, label] of units) {
    if (Math.abs(value) >= size) return `US$ ${nf.format(Math.round((value / size) * 10) / 10)} ${label}`;
  }
  return `US$ ${nf.format(value)}`;
}

/** Coordenadas legíveis: (34.632, -120.611) → "34,632° N · 120,611° O". */
export function formatCoordinates(latitude: number | null | undefined, longitude: number | null | undefined): string | null {
  if (latitude === null || latitude === undefined || longitude === null || longitude === undefined) return null;
  const lat = `${coordinateFormat.format(Math.abs(latitude))}° ${latitude >= 0 ? 'N' : 'S'}`;
  const lon = `${coordinateFormat.format(Math.abs(longitude))}° ${longitude >= 0 ? 'L' : 'O'}`;
  return `${lat} · ${lon}`;
}
