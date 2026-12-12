/**
 * Tipos das respostas da spacex-launches-api (contrato documentado em /docs, OpenAPI 3.1).
 *
 * Como são dois repos, os tipos ficam duplicados: ao mudar o contrato na API, atualize este arquivo junto.
 *
 * Convenções do contrato:
 * - Datas são strings ISO 8601 em UTC (ex.: "2026-12-13T00:20:00Z"). Converta para o fuso local só na tela.
 * - Campos que a LL2 pode não informar vêm como `null`, nunca ausentes.
 * - As unidades estão no nome do campo: M (metros), T (toneladas), KN (quilonewtons), Kg.
 */

// ---------- Lista (GET /launches/upcoming e /launches/past) ----------

export interface LaunchStatus {
  /** Ex.: "Go", "TBC", "TBD", "In Flight", "Success", "Failure". Bom para decidir a cor do selo. */
  abbrev: string;
  /** Ex.: "Go for Launch", "To Be Confirmed", "Launch Successful". */
  name: string;
}

export interface Mission {
  name: string;
  description: string | null;
  type: string | null;
  orbit: string | null;
}

export interface Launchpad {
  name: string;
  /** Ex.: "Vandenberg SFB, CA, USA". */
  location: string | null;
}

export interface LaunchImage {
  url: string;
  thumbnail: string | null;
}

/**
 * Item das listas (LaunchSummary na API). Também é a base do detalhe:
 * os mesmos campos existem em LaunchDetail.
 */
export interface Launch {
  id: string;
  /** "Foguete | Missão", ex.: "Falcon 9 Block 5 | NROL-105". */
  name: string;
  /** Data prevista (NET, "no earlier than"). */
  date: string;
  /** Precisão da data prevista, ex.: "Minute", "Hour", "Day", "Month". */
  datePrecision: string | null;
  window: { start: string | null; end: string | null };
  status: LaunchStatus;
  /** Nome completo do foguete, ex.: "Falcon 9 Block 5". */
  rocket: string;
  mission: Mission | null;
  launchpad: Launchpad;
  image: LaunchImage | null;
  /** Há transmissão ao vivo agora. */
  webcastLive: boolean;
  failReason: string | null;
}

// ---------- Detalhe (GET /launches/:id) ----------

export interface LaunchLink {
  title: string | null;
  url: string;
  type: string | null;
}

export interface Webcast extends LaunchLink {
  publisher: string | null;
  live: boolean;
  startTime: string | null;
}

export interface TimelineEvent {
  /** Duração ISO 8601 relativa ao T-0, ex.: "-PT38M". */
  relativeTime: string | null;
  event: string;
  description: string | null;
}

export interface Landing {
  attempt: boolean | null;
  /** null enquanto o lançamento não acontece. true/false depois. */
  success: boolean | null;
  /** Ex.: "ASDS" (navio-drone), "RTLS" (volta ao local de lançamento). */
  type: string | null;
  /** Ex.: "OCISLY", "LZ-4". */
  location: string | null;
}

export interface Booster {
  /** Ex.: "B1081". null quando a LL2 ainda não definiu o booster. */
  serial: string | null;
  /** Número deste voo do booster. */
  flightNumber: number | null;
  reused: boolean | null;
  landing: Landing | null;
}

export interface RocketSpecs {
  description: string | null;
  reusable: boolean | null;
  lengthM: number | null;
  diameterM: number | null;
  launchMassT: number | null;
  thrustKN: number | null;
  leoCapacityKg: number | null;
  gtoCapacityKg: number | null;
}

export interface LaunchUpdate {
  comment: string;
  createdAt: string;
  url: string | null;
}

/** Detalhe de um lançamento: todos os campos de Launch, mais os do detalhe. */
export interface LaunchDetail extends Launch {
  webcasts: Webcast[];
  links: LaunchLink[];
  timeline: TimelineEvent[];
  patch: { name: string; imageUrl: string } | null;
  /** Primeiro estágio. A API devolve um só (no Falcon Heavy, o central). */
  booster: Booster | null;
  rocketSpecs: RocketSpecs;
  updates: LaunchUpdate[];
}

// ---------- Envelopes das respostas ----------

export interface CacheMeta {
  /** Quando a API buscou o dado na LL2. */
  cachedAt: string;
  /** true quando o dado venceu e está sendo atualizado (ou a LL2 está fora). Vale avisar na tela. */
  stale: boolean;
}

export interface ListMeta extends CacheMeta {
  page: number;
  pageSize: number;
  /** Total de lançamentos na lista (todas as páginas). */
  total: number;
  /** Existe próxima página ("ver mais"). */
  hasMore: boolean;
}

export interface LaunchList {
  /** Próximos: do mais próximo ao mais distante. Passados: do mais recente ao mais antigo. */
  data: Launch[];
  meta: ListMeta;
}

export interface LaunchDetailResponse {
  data: LaunchDetail;
  meta: CacheMeta;
}

// ---------- Erros ----------

export type ApiErrorCode =
  | 'VALIDATION_ERROR' // 400: page ou id inválido
  | 'NOT_FOUND' // 404: lançamento não existe ou não é da SpaceX
  | 'ROUTE_NOT_FOUND' // 404: rota não existe
  | 'UPSTREAM_ERROR' // 502: LL2 fora do ar e sem cache
  | 'UPSTREAM_RATE_LIMITED' // 503: sem chamadas à LL2 e sem cache (com Retry-After)
  | 'INTERNAL_ERROR'; // 500

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode;
    message: string;
    /** Id da requisição, o mesmo do header X-Request-Id e do log da API. */
    requestId: string;
    /** Só no 400: erros de validação. */
    details?: unknown;
  };
}

// ---------- Parâmetros ----------

export type LaunchListKind = 'upcoming' | 'past';

export interface LaunchListParams {
  /** De 1 a 10, com 20 itens por página. Sem valor, a API devolve a página 1. */
  page?: number;
}
