import type { ApiErrorBody, ApiErrorCode } from './types';

/**
 * Códigos que o próprio cliente gera, além dos que a API devolve:
 * - NETWORK_ERROR: a requisição nem chegou a uma resposta (sem internet, timeout).
 * - HTTP_ERROR: resposta de erro sem o corpo padrão da API (ex.: o proxy do Vite sem o backend no ar).
 * - INVALID_RESPONSE: resposta de sucesso que não é JSON.
 */
export type ClientErrorCode = ApiErrorCode | 'NETWORK_ERROR' | 'HTTP_ERROR' | 'INVALID_RESPONSE';

export class ApiError extends Error {
  /** Status HTTP. 0 quando não houve resposta (NETWORK_ERROR). */
  readonly status: number;
  readonly code: ClientErrorCode;

  constructor(message: string, status: number, code: ClientErrorCode) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Confere se um JSON qualquer tem o formato `{ error: { code, message } }` da API. */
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
      return 'A fonte dos dados está ocupada agora. Tente de novo em alguns minutos.';
    case 'UPSTREAM_ERROR':
      return 'Não foi possível buscar os lançamentos agora. Tente de novo em instantes.';
    case 'NETWORK_ERROR':
    case 'HTTP_ERROR':
      return 'Não foi possível falar com o servidor. Verifique sua conexão.';
    default:
      return 'Algo deu errado. Tente novamente.';
  }
}
