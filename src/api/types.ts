/**
 * Tipos das respostas da spacex-launches-api.
 *
 * Espelham `src/modules/launches/launch.types.ts` do backend. Como são dois repos, os tipos ficam
 * duplicados: ao mudar o contrato na API, atualize este arquivo junto.
 *
 * Convenções do contrato:
 * - Datas são strings ISO 8601 em UTC (ex.: "2026-12-13T00:20:00Z"). Converta para o fuso local só na tela.
 * - Campos que a LL2 pode não informar vêm como `null`, nunca ausentes.
 * - As unidades estão no nome do campo: metros, toneladas, kg, km, dólares.
 */

// ---------- Lista (GET /launches/upcoming e /launches/past) ----------

export interface LaunchStatus {
  /** Ex.: "Go for Launch", "To Be Confirmed", "Launch Successful". */
  name: string;
  /** Ex.: "Go", "TBC", "TBD", "Success", "Failure". Bom para decidir a cor do selo. */
  abbrev: string;
}

export interface Mission {
  name: string;
  type: string | null;
  description: string | null;
  orbit: string | null;
}

export interface Launchpad {
  name: string;
  location: string | null;
  mapUrl: string | null;
}

/** Item das listas. Também é a base do detalhe: os mesmos campos existem em LaunchDetail. */
export interface Launch {
  id: string;
  name: string;
  status: LaunchStatus | null;
  /** Data prevista (NET, "no earlier than"). */
  date: string | null;
  window: { start: string | null; end: string | null };
  /** Nome completo do foguete, ex.: "Falcon 9 Block 5". */
  rocket: string | null;
  mission: Mission | null;
  launchpad: Launchpad | null;
  image: string | null;
  thumbnail: string | null;
  webcast: { live: boolean; urls: string[] };
}

// ---------- Detalhe (GET /launches/:id) ----------

export interface MissionDetail extends Mission {
  agencies: string[];
}

export interface LaunchpadDetail extends Launchpad {
  latitude: number | null;
  longitude: number | null;
  mapImage: string | null;
}

export interface RocketDetails {
  name: string;
  description: string | null;
  manufacturer: string | null;
  reusable: boolean | null;
  heightMeters: number | null;
  diameterMeters: number | null;
  launchMassTonnes: number | null;
  leoCapacityKg: number | null;
  gtoCapacityKg: number | null;
  launchCostUsd: number | null;
  /** Data do primeiro voo, ex.: "2018-05-11". */
  maidenFlight: string | null;
  wikiUrl: string | null;
}

export interface Landing {
  attempt: boolean | null;
  /** null enquanto o lançamento não acontece. true/false depois. */
  success: boolean | null;
  location: string | null;
  locationAbbrev: string | null;
  type: string | null;
  description: string | null;
  downrangeKm: number | null;
}

export interface Booster {
  serialNumber: string | null;
  /** Ex.: "Core", "Strap-on booster". */
  type: string | null;
  /** Número deste voo do booster. */
  flightNumber: number | null;
  reused: boolean | null;
  landing: Landing | null;
}

/**
 * Detalhe de um lançamento. Tem todos os campos de Launch, com os mesmos nomes,
 * então um LaunchDetail pode ser passado para qualquer componente que recebe Launch.
 */
export interface LaunchDetail extends Omit<Launch, 'mission' | 'launchpad'> {
  mission: MissionDetail | null;
  launchpad: LaunchpadDetail | null;
  lastUpdated: string | null;
  /** Precisão da data prevista, ex.: "Minute", "Hour", "Day", "Month". */
  datePrecision: string | null;
  /** Chance (0 a 100) de o clima permitir o lançamento. */
  probability: number | null;
  weatherConcerns: string | null;
  failReason: string | null;
  rocketDetails: RocketDetails | null;
  /** Falcon 9 tem 1; Falcon Heavy tem 3. */
  boosters: Booster[];
}

// ---------- Envelopes das respostas ----------

export interface CacheMeta {
  /** Quando a API buscou o dado na LL2. */
  cachedAt: string;
  /** true quando a LL2 falhou e a API devolveu o último dado que tinha. Vale avisar na tela. */
  stale: boolean;
}

export interface ListMeta extends CacheMeta {
  /** Quantos itens vieram em `data`. */
  count: number;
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
  | 'VALIDATION_ERROR' // 400: limit ou id inválido
  | 'NOT_FOUND' // 404: lançamento não existe ou não é da SpaceX
  | 'ROUTE_NOT_FOUND' // 404: rota não existe
  | 'UPSTREAM_ERROR' // 502: LL2 fora do ar e sem cache
  | 'UPSTREAM_RATE_LIMITED' // 503: LL2 limitou as chamadas e sem cache
  | 'INTERNAL_ERROR'; // 500

export interface ApiErrorBody {
  error: { code: ApiErrorCode; message: string };
}

// ---------- Parâmetros ----------

export type LaunchListKind = 'upcoming' | 'past';

export interface LaunchListParams {
  /** De 1 a 20. Sem valor, a API devolve 20. */
  limit?: number;
}
