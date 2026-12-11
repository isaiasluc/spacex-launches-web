/**
 * Datas em pt-BR. A API manda ISO em UTC; aqui elas viram o fuso de quem está vendo
 * (ou o `timeZone` informado, útil nos testes).
 */

export interface DateFormatOptions {
  /** Fuso IANA, ex.: "America/Sao_Paulo". Padrão: o do navegador. */
  timeZone?: string;
  /** "Agora", para decidir se mostra o ano. Padrão: new Date(). */
  now?: Date;
  /**
   * Precisão da data na LL2 (`datePrecision` do detalhe): "Month", "Day", "Hour", "Minute"...
   * Com precisão de mês ou dia, não faz sentido mostrar hora.
   */
  precision?: string | null;
}

type Parts = Record<'day' | 'month' | 'year' | 'hour' | 'minute', string>;

function getParts(date: Date, timeZone?: string): Parts {
  const parts = new Intl.DateTimeFormat('pt-BR', {
    timeZone,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
  // O Intl abrevia o mês com ponto ("dez."); no layout fica sem ("dez").
  return { day: get('day'), month: get('month').replace('.', ''), year: get('year'), hour: get('hour'), minute: get('minute') };
}

function parse(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

const MONTH_PRECISIONS = new Set(['Month', 'Quarter', 'Year', 'Fiscal Year', 'Half']);

/**
 * Data curta para cartões e listas.
 * - "15 dez · 23:05" (ano atual)
 * - "10 jan 2027 · 09:00" (outro ano)
 * - "15 dez" com precisão de dia; "dez 2026" com precisão de mês ou menor
 * - "Data a definir" sem data
 */
export function formatLaunchDate(iso: string | null | undefined, options: DateFormatOptions = {}): string {
  const date = parse(iso);
  if (!date) return 'Data a definir';

  const { timeZone, now = new Date(), precision } = options;
  const p = getParts(date, timeZone);

  if (precision && MONTH_PRECISIONS.has(precision)) return `${p.month} ${p.year}`;

  const sameYear = p.year === getParts(now, timeZone).year;
  const day = sameYear ? `${p.day} ${p.month}` : `${p.day} ${p.month} ${p.year}`;

  if (precision === 'Day') return day;
  return `${day} · ${p.hour}:${p.minute}`;
}

/** Data completa para o detalhe: "12 dez 2026, 21:20". */
export function formatFullDate(iso: string | null | undefined, options: DateFormatOptions = {}): string {
  const date = parse(iso);
  if (!date) return 'Data a definir';

  const p = getParts(date, options.timeZone);
  if (options.precision && MONTH_PRECISIONS.has(options.precision)) return `${p.month} ${p.year}`;
  if (options.precision === 'Day') return `${p.day} ${p.month} ${p.year}`;
  return `${p.day} ${p.month} ${p.year}, ${p.hour}:${p.minute}`;
}

/** Minutos → "2d 6h 34min", "6h 5min" ou "12min". */
function formatDuration(totalMinutes: number): string {
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `${days}d ${hours}h ${minutes}min`;
  if (hours > 0) return `${hours}h ${minutes}min`;
  return `${minutes}min`;
}

/**
 * Tempo até a data, para "Faltam ...": "2d 6h 34min", "6h 5min", "12min".
 * Devolve null se a data já passou ou não existe.
 */
export function formatTimeUntil(iso: string | null | undefined, now: Date = new Date()): string | null {
  const date = parse(iso);
  if (!date) return null;

  const totalMinutes = Math.floor((date.getTime() - now.getTime()) / 60_000);
  return totalMinutes < 0 ? null : formatDuration(totalMinutes);
}

/**
 * Tempo desde a data, para "Há ...": "2d 19h 36min", "3h 2min", "5min".
 * Devolve null se a data ainda não chegou ou não existe.
 */
export function formatTimeSince(iso: string | null | undefined, now: Date = new Date()): string | null {
  const date = parse(iso);
  if (!date) return null;

  const totalMinutes = Math.floor((now.getTime() - date.getTime()) / 60_000);
  return totalMinutes < 0 ? null : formatDuration(totalMinutes);
}

const PRECISION_LABELS: Record<string, string> = {
  Second: 'segundo',
  Minute: 'minuto',
  Hour: 'hora',
  Morning: 'manhã',
  Afternoon: 'tarde',
  Day: 'dia',
  Week: 'semana',
  Month: 'mês',
  Quarter: 'trimestre',
  Half: 'semestre',
  Year: 'ano',
  'Fiscal Year': 'ano fiscal',
  Decade: 'década',
};

/** Precisão da LL2 em português: "Minute" → "minuto". Desconhecida: o valor original. */
export function formatPrecision(precision: string | null | undefined): string | null {
  if (!precision) return null;
  return PRECISION_LABELS[precision] ?? precision;
}

/**
 * Janela de lançamento: "21:20 às 01:20".
 * Início igual ao fim vira "Instantânea, 21:20" (o foguete precisa sair naquele minuto exato).
 */
export function formatWindow(
  start: string | null | undefined,
  end: string | null | undefined,
  options: Pick<DateFormatOptions, 'timeZone'> = {},
): string | null {
  const startDate = parse(start);
  const endDate = parse(end);
  if (!startDate || !endDate) return null;

  const s = getParts(startDate, options.timeZone);
  const e = getParts(endDate, options.timeZone);
  const startTime = `${s.hour}:${s.minute}`;
  if (startDate.getTime() === endDate.getTime()) return `Instantânea, ${startTime}`;
  return `${startTime} às ${e.hour}:${e.minute}`;
}
