import axios, { AxiosError, CanceledError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';
import { describe, expect, it, vi } from 'vitest';
import { launchDetailResponse, upcomingList } from '../test/fixtures';
import { createApiClient } from './client';
import { ApiError, describeApiError } from './errors';

const ID = launchDetailResponse.data.id;

type Reply = { status: number; data: unknown; headers?: Record<string, string> };

/**
 * Cria um cliente com um adapter falso no lugar do transporte HTTP do axios.
 * `respond` devolve { status, data } ou lança o erro que o axios lançaria (rede, timeout, cancelamento).
 * Status fora de 2xx vira AxiosError com `response`, como o adapter real faz.
 */
function setup(respond: (config: InternalAxiosRequestConfig) => Reply | Promise<Reply>) {
  const adapter = vi.fn<AxiosAdapter>().mockImplementation(async (config) => {
    const { status, data, headers = {} } = await respond(config);
    const response = { data, status, statusText: '', headers, config, request: {} };
    if (status >= 200 && status < 300) return response;
    throw new AxiosError(`Request failed with status code ${status}`, AxiosError.ERR_BAD_RESPONSE, config, {}, response);
  });

  const client = createApiClient({ baseUrl: '/api', adapter });
  const lastConfig = () => adapter.mock.calls.at(-1)![0];
  const calledUrl = () => axios.getUri(lastConfig());
  return { client, adapter, lastConfig, calledUrl };
}

describe('createApiClient', () => {
  describe('getLaunches', () => {
    it('busca a lista de próximos e devolve o corpo da resposta', async () => {
      const { client, calledUrl } = setup(() => ({ status: 200, data: upcomingList }));

      const result = await client.getLaunches('upcoming');

      expect(calledUrl()).toBe('/api/launches/upcoming');
      expect(result.data[0]?.name).toBe('Falcon 9 Block 5 | USSF-xxx ("TH-4")');
      expect(result.meta).toMatchObject({ page: 1, pageSize: 20, total: 2, hasMore: false });
    });

    it('envia a page na query quando informada', async () => {
      const { client, calledUrl } = setup(() => ({ status: 200, data: upcomingList }));

      await client.getLaunches('past', { page: 2 });

      expect(calledUrl()).toBe('/api/launches/past?page=2');
    });

    it('repassa o signal para o axios', async () => {
      const { client, lastConfig } = setup(() => ({ status: 200, data: upcomingList }));
      const controller = new AbortController();

      await client.getLaunches('upcoming', {}, { signal: controller.signal });

      expect(lastConfig().signal).toBe(controller.signal);
    });

    it('pede JSON e tem timeout', async () => {
      const { client, lastConfig } = setup(() => ({ status: 200, data: upcomingList }));

      await client.getLaunches('upcoming');

      expect(lastConfig().headers.Accept).toBe('application/json');
      expect(lastConfig().timeout).toBe(15_000);
    });
  });

  describe('getLaunch', () => {
    it('busca o detalhe pelo id', async () => {
      const { client, calledUrl } = setup(() => ({ status: 200, data: launchDetailResponse }));

      const result = await client.getLaunch(ID);

      expect(calledUrl()).toBe(`/api/launches/${ID}`);
      expect(result.data.booster?.landing?.location).toBe('OCISLY');
    });

    it('codifica o id na URL', async () => {
      const { client, calledUrl } = setup(() => ({ status: 200, data: launchDetailResponse }));

      await client.getLaunch('a/b?c');

      expect(calledUrl()).toBe('/api/launches/a%2Fb%3Fc');
    });
  });

  describe('erros', () => {
    it('transforma o erro padrão da API em ApiError com status e code', async () => {
      const { client } = setup(() => ({
        status: 404,
        data: { error: { code: 'NOT_FOUND', message: `Lançamento ${ID} não encontrado`, requestId: 'req-1' } },
      }));

      const error = await client.getLaunch(ID).catch((e: unknown) => e);

      expect(error).toBeInstanceOf(ApiError);
      expect(error).toMatchObject({ status: 404, code: 'NOT_FOUND', message: `Lançamento ${ID} não encontrado`, requestId: 'req-1' });
    });

    it('no 503 de limite de chamadas, guarda o Retry-After e a mensagem diz quando tentar', async () => {
      const { client } = setup(() => ({
        status: 503,
        headers: { 'retry-after': '300' },
        data: { error: { code: 'UPSTREAM_RATE_LIMITED', message: 'Serviço indisponível', requestId: 'req-2' } },
      }));

      const error = await client.getLaunches('upcoming').catch((e: unknown) => e);

      expect(error).toMatchObject({ status: 503, code: 'UPSTREAM_RATE_LIMITED', retryAfterSeconds: 300 });
      expect(describeApiError(error)).toBe('A fonte dos dados está ocupada agora. Tente de novo em 5 minutos.');
    });

    it('usa HTTP_ERROR quando o erro vem sem o corpo da API (ex.: backend desligado atrás do proxy)', async () => {
      const { client } = setup(() => ({ status: 502, data: '' }));

      await expect(client.getLaunches('upcoming')).rejects.toMatchObject({ status: 502, code: 'HTTP_ERROR' });
    });

    it('usa NETWORK_ERROR quando a requisição falha sem resposta', async () => {
      const { client } = setup((config) => {
        throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config);
      });

      await expect(client.getLaunches('upcoming')).rejects.toMatchObject({ status: 0, code: 'NETWORK_ERROR' });
    });

    it('usa NETWORK_ERROR com mensagem de timeout quando a API demora demais', async () => {
      const { client } = setup((config) => {
        throw new AxiosError('timeout of 15000ms exceeded', AxiosError.ECONNABORTED, config);
      });

      await expect(client.getLaunches('upcoming')).rejects.toMatchObject({
        code: 'NETWORK_ERROR',
        message: 'A API demorou demais para responder',
      });
    });

    it('usa INVALID_RESPONSE quando o sucesso não é JSON', async () => {
      const { client } = setup(() => ({ status: 200, data: '<html></html>' }));

      await expect(client.getLaunches('upcoming')).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
    });

    it('repassa o cancelamento sem transformar em erro de rede', async () => {
      const { client } = setup(() => {
        throw new CanceledError();
      });

      const error = await client.getLaunches('upcoming').catch((e: unknown) => e);

      expect(axios.isCancel(error)).toBe(true);
      expect(error).not.toBeInstanceOf(ApiError);
    });
  });
});

describe('describeApiError', () => {
  it.each([
    [new ApiError('x', 404, 'NOT_FOUND'), 'Lançamento não encontrado.'],
    [new ApiError('x', 400, 'VALIDATION_ERROR'), 'Endereço inválido. Confira o link e tente de novo.'],
    [new ApiError('x', 503, 'UPSTREAM_RATE_LIMITED'), 'A fonte dos dados está ocupada agora. Tente de novo em alguns minutos.'],
    [new ApiError('x', 502, 'UPSTREAM_ERROR'), 'Não foi possível buscar os lançamentos agora. Tente de novo em instantes.'],
    [new ApiError('x', 0, 'NETWORK_ERROR'), 'Não foi possível falar com o servidor. Verifique sua conexão.'],
    [new Error('qualquer'), 'Algo deu errado. Tente novamente.'],
  ])('mensagem para %s', (error, expected) => {
    expect(describeApiError(error)).toBe(expected);
  });
});
