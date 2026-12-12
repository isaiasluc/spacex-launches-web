import type { ApiErrorBody, ApiErrorCode } from './types';

/**
 * Códigos que o próprio cliente gera, além dos que a API devolve:
 * - NETWORK_ERROR: a requisição nem chegou a uma resposta (sem internet, timeout).
 * - HTTP_ERROR: resposta de erro sem o corpo padrão da API (ex.: o proxy do Vite sem o backend no ar).
 * - INVALID_RESPONSE: resposta de sucesso que não é JSON.
 */
export type ClientErrorCode = ApiErrorCode | 'NETWORK_ERROR' | 'HTTP_ERROR' | 'INVALID_RESPONSE';

export interface ApiErrorExtras {
  /** Id da requisição na API (para cruzar com o log). */
  requestId?: string;
  /** No 503: segundos até valer a pena tentar de novo (header Retry-After). */
  retryAfterSeconds?: number;
}

export class ApiError extends Error {
  /** Status HTTP. 0 quando não houve resposta (NETWORK_ERROR). */
  readonly status: number;
  readonly code: ClientErrorCode;
  readonly requestId: string | undefined;
  readonly retryAfterSeconds: number | undefined;

  constructor(message: string, status: number, code: ClientErrorCode, extras: ApiErrorExtras = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.requestId = extras.requestId;
    this.retryAfterSeconds = extras.retryAfterSeconds;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Confere se um JSON qualquer tem o formato `{ error: { code, message, requestId } }` da API. */
export function isApiErrorBody(body: unknown): body is ApiErrorBody {
  if (typeof body !== 'object' || body === null || !('error' in body)) return false;
  const error = (body as { error: unknown }).error;
  return (
    typeof error === 'object' &&
    error !== null &&
    typeof (error as { code?: unknown }).code === 'string' &&
    typeof (error as { message?: unknown }).message === 'string'
  );
}

/** Mensagem em português para mostrar ao usuário. A mensagem técnica fica em `error.message`. */
export function describeApiError(error: unknown): string {
  if (!isApiError(error)) return 'Algo deu errado. Tente novamente.';

  switch (error.code) {
    case 'NOT_FOUND':
    case 'ROUTE_NOT_FOUND':
      return 'Lançamento não encontrado.';
    case 'VALIDATION_ERROR':
      return 'Endereço inválido. Confira o link e tente de novo.';
    case 'UPSTREAM_RATE_LIMITED':
      return `A fonte dos dados está ocupada agora. Tente de novo ${formatRetryAfter(error.retryAfterSeconds)}.`;
    case 'UPSTREAM_ERROR':
      return 'Não foi possível buscar os lançamentos agora. Tente de novo em instantes.';
    case 'NETWORK_ERROR':
    case 'HTTP_ERROR':
      return 'Não foi possível falar com o servidor. Verifique sua conexão.';
    default:
      return 'Algo deu errado. Tente novamente.';
  }
}

/** 300 → "em 5 minutos"; 45 → "em 1 minuto"; sem valor → "em alguns minutos". */
function formatRetryAfter(seconds: number | undefined): string {
  if (!seconds) return 'em alguns minutos';
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  return minutes === 1 ? 'em 1 minuto' : `em ${minutes} minutos`;
}
