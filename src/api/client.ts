import axios, { type AxiosAdapter, type AxiosError, type AxiosInstance } from 'axios';
import { API_URL } from '../config/env';
import { ApiError, isApiErrorBody } from './errors';
import type { LaunchDetailResponse, LaunchList, LaunchListKind, LaunchListParams } from './types';

export interface ApiClientOptions {
  /** URL base, sem barra no final. Padrão: VITE_API_URL (ou /api). */
  baseUrl?: string;
  /** Tempo máximo de uma requisição, em ms. */
  timeoutMs?: number;
  /** Injetável nos testes: troca o transporte HTTP do axios por um falso. */
  adapter?: AxiosAdapter;
}

export interface RequestOptions {
  /** Repassado ao axios. O TanStack Query usa para cancelar requisições que ninguém mais espera. */
  signal?: AbortSignal;
}

export function createApiClient({ baseUrl = API_URL, timeoutMs = 15_000, adapter }: ApiClientOptions = {}) {
  const http: AxiosInstance = axios.create({
    baseURL: baseUrl,
    timeout: timeoutMs,
    headers: { Accept: 'application/json' },
    ...(adapter ? { adapter } : {}),
  });

  // Toda resposta de sucesso precisa ser um JSON (objeto). Ex.: um HTML do servidor não passa.
  http.interceptors.response.use((response) => {
    if (typeof response.data !== 'object' || response.data === null) {
      throw new ApiError('A API respondeu sem um JSON válido', response.status, 'INVALID_RESPONSE');
    }
    return response;
  }, toApiError);

  return {
    /** Próximos (do mais próximo ao mais distante) ou passados (do mais recente ao mais antigo). */
    async getLaunches(kind: LaunchListKind, params: LaunchListParams = {}, { signal }: RequestOptions = {}) {
      // O axios omite da query os parâmetros undefined: sem page, a URL fica /launches/upcoming (página 1).
      const { data } = await http.get<LaunchList>(`/launches/${kind}`, { params: { page: params.page }, signal });
      return data;
    },

    /** Detalhe de um lançamento pelo id (UUID). */
    async getLaunch(id: string, { signal }: RequestOptions = {}) {
      const { data } = await http.get<LaunchDetailResponse>(`/launches/${encodeURIComponent(id)}`, { signal });
      return data;
    },
  };
}

/** Converte qualquer erro do axios em ApiError. Cancelamento passa como veio. */
function toApiError(error: unknown): never {
  if (error instanceof ApiError || axios.isCancel(error) || !axios.isAxiosError(error)) throw error;

  const axiosError = error as AxiosError;
  const response = axiosError.response;

  if (!response) {
    const timedOut = axiosError.code === 'ECONNABORTED' || axiosError.code === 'ETIMEDOUT';
    throw new ApiError(timedOut ? 'A API demorou demais para responder' : 'Falha de rede ao chamar a API', 0, 'NETWORK_ERROR');
  }

  if (isApiErrorBody(response.data)) {
    throw new ApiError(response.data.error.message, response.status, response.data.error.code, {
      requestId: response.data.error.requestId,
      retryAfterSeconds: parseRetryAfter(response.headers['retry-after']),
    });
  }
  throw new ApiError(`A API respondeu ${response.status} sem detalhes`, response.status, 'HTTP_ERROR');
}

/** Retry-After em segundos (o 503 da API manda). Valor ausente ou inválido vira undefined. */
function parseRetryAfter(value: unknown): number | undefined {
  const seconds = Number(value);
  return typeof value === 'string' && Number.isFinite(seconds) && seconds > 0 ? seconds : undefined;
}

export type ApiClient = ReturnType<typeof createApiClient>;

/** Instância usada pelo app. */
export const api = createApiClient();
