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
   * Precisão da data na LL2 (`datePrecision`): "Minute", "Hour", "Day", "Month", "Quarter 4", "Year"...
   * Sem horário definido (dia ou menos preciso), não faz sentido mostrar hora.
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

/** Precisões em que a LL2 sabe o horário. Sem precisão informada, a data é tratada como exata. */
const TIME_PRECISIONS = new Set(['Second', 'Minute', 'Hour']);

/**
 * A data tem horário definido? Só aí fazem sentido a hora e a contagem regressiva ("Faltam 2d 6h").
 * Com precisão de dia, mês, trimestre ou ano, a LL2 manda uma data "de referência" (ex.: o último dia do mês).
 */
export function hasExactTime(precision: string | null | undefined): boolean {
  return !precision || TIME_PRECISIONS.has(precision);
}

/**
 * Datas sem horário vêm à meia-noite UTC (ex.: "2027-01-06T00:00:00Z" com precisão de dia).
 * No fuso do Brasil isso cairia no dia (ou mês) anterior, então elas são lidas em UTC.
 */
function partsFor(date: Date, precision: string | null | undefined, timeZone?: string): Parts {
  return getParts(date, hasExactTime(precision) ? timeZone : 'UTC');
}

/** Período para precisões maiores que o dia: "dez 2026", "4º tri 2026", "1º sem 2027", "2027". Senão, null. */
function formatPeriod(p: Parts, precision: string | null | undefined): string | null {
  if (!precision) return null;
  const quarter = /^Quarter (\d)$/.exec(precision);
  if (quarter) return `${quarter[1]}º tri ${p.year}`;
  const half = /^Half (\d)$/.exec(precision);
  if (half) return `${half[1]}º sem ${p.year}`;
  if (precision === 'Year' || precision === 'Fiscal Year' || precision === 'Decade') return p.year;
  if (precision === 'Month' || precision === 'Quarter' || precision === 'Half') return `${p.month} ${p.year}`;
  return null;
}

/**
 * Data curta para cartões e listas.
 * - "15 dez · 23:05" (ano atual)
 * - "10 jan 2027 · 09:00" (outro ano)
 * - "15 dez" com precisão de dia; "dez 2026", "4º tri 2026" ou "2027" com precisão de mês, trimestre ou ano
 * - "Data a definir" sem data
 */
export function formatLaunchDate(iso: string | null | undefined, options: DateFormatOptions = {}): string {
  const date = parse(iso);
  if (!date) return 'Data a definir';

  const { timeZone, now = new Date(), precision } = options;
  const p = partsFor(date, precision, timeZone);

  const period = formatPeriod(p, precision);
  if (period) return period;

  const sameYear = p.year === getParts(now, timeZone).year;
  const day = sameYear ? `${p.day} ${p.month}` : `${p.day} ${p.month} ${p.year}`;

  if (!hasExactTime(precision)) return day;
  return `${day} · ${p.hour}:${p.minute}`;
}

/** Data completa para o detalhe: "12 dez 2026, 21:20". */
export function formatFullDate(iso: string | null | undefined, options: DateFormatOptions = {}): string {
  const date = parse(iso);
  if (!date) return 'Data a definir';

  const p = partsFor(date, options.precision, options.timeZone);
  const period = formatPeriod(p, options.precision);
  if (period) return period;
  if (!hasExactTime(options.precision)) return `${p.day} ${p.month} ${p.year}`;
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
  // "Quarter 4" e "Half 1" trazem o número junto; o rótulo é o mesmo de "Quarter" e "Half".
  const base = precision.replace(/ \d$/, '');
  return PRECISION_LABELS[base] ?? precision;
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
